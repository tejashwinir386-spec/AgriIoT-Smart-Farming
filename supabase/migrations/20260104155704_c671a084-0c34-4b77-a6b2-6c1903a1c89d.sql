-- Create app_role enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'farmer', 'viewer');

-- Create profiles table for user information
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  role TEXT DEFAULT 'farmer',
  location TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user_roles table for role-based access control
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'farmer',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Create farms table
CREATE TABLE public.farms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  location TEXT,
  area_size DECIMAL,
  area_unit TEXT DEFAULT 'acres',
  crop_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create sensors table
CREATE TABLE public.sensors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- temperature, humidity, soil_moisture, ph, light, rainfall, water_tank, battery
  unit TEXT NOT NULL,
  min_threshold DECIMAL,
  max_threshold DECIMAL,
  is_active BOOLEAN DEFAULT true,
  last_reading DECIMAL,
  last_reading_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create sensor_readings table for historical data
CREATE TABLE public.sensor_readings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sensor_id UUID NOT NULL REFERENCES public.sensors(id) ON DELETE CASCADE,
  value DECIMAL NOT NULL,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create irrigation_schedules table
CREATE TABLE public.irrigation_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  zone_name TEXT NOT NULL,
  is_auto_mode BOOLEAN DEFAULT true,
  is_active BOOLEAN DEFAULT false,
  moisture_threshold INTEGER DEFAULT 40,
  start_time TIME,
  end_time TIME,
  days_of_week TEXT[], -- Array of day names
  last_run_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create weather_alerts table
CREATE TABLE public.weather_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL, -- rain, frost, heat, storm
  severity TEXT NOT NULL, -- low, medium, high
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sensors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sensor_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.irrigation_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_alerts ENABLE ROW LEVEL SECURITY;

-- Security definer function to check user roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for farms
CREATE POLICY "Users can view their own farms" ON public.farms FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own farms" ON public.farms FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own farms" ON public.farms FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own farms" ON public.farms FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for sensors (through farm ownership)
CREATE POLICY "Users can view sensors of their farms" ON public.sensors FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.farms WHERE farms.id = sensors.farm_id AND farms.user_id = auth.uid())
);
CREATE POLICY "Users can create sensors for their farms" ON public.sensors FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.farms WHERE farms.id = sensors.farm_id AND farms.user_id = auth.uid())
);
CREATE POLICY "Users can update sensors of their farms" ON public.sensors FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.farms WHERE farms.id = sensors.farm_id AND farms.user_id = auth.uid())
);
CREATE POLICY "Users can delete sensors of their farms" ON public.sensors FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.farms WHERE farms.id = sensors.farm_id AND farms.user_id = auth.uid())
);

-- RLS Policies for sensor_readings
CREATE POLICY "Users can view readings of their sensors" ON public.sensor_readings FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.sensors s
    JOIN public.farms f ON s.farm_id = f.id
    WHERE s.id = sensor_readings.sensor_id AND f.user_id = auth.uid()
  )
);
CREATE POLICY "Users can insert readings for their sensors" ON public.sensor_readings FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.sensors s
    JOIN public.farms f ON s.farm_id = f.id
    WHERE s.id = sensor_readings.sensor_id AND f.user_id = auth.uid()
  )
);

-- RLS Policies for irrigation_schedules
CREATE POLICY "Users can view irrigation of their farms" ON public.irrigation_schedules FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.farms WHERE farms.id = irrigation_schedules.farm_id AND farms.user_id = auth.uid())
);
CREATE POLICY "Users can create irrigation for their farms" ON public.irrigation_schedules FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.farms WHERE farms.id = irrigation_schedules.farm_id AND farms.user_id = auth.uid())
);
CREATE POLICY "Users can update irrigation of their farms" ON public.irrigation_schedules FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.farms WHERE farms.id = irrigation_schedules.farm_id AND farms.user_id = auth.uid())
);
CREATE POLICY "Users can delete irrigation of their farms" ON public.irrigation_schedules FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.farms WHERE farms.id = irrigation_schedules.farm_id AND farms.user_id = auth.uid())
);

-- RLS Policies for weather_alerts
CREATE POLICY "Users can view alerts of their farms" ON public.weather_alerts FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.farms WHERE farms.id = weather_alerts.farm_id AND farms.user_id = auth.uid())
);
CREATE POLICY "Users can update alerts of their farms" ON public.weather_alerts FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.farms WHERE farms.id = weather_alerts.farm_id AND farms.user_id = auth.uid())
);

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', 'New User'),
    NEW.email
  );
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'farmer');
  
  RETURN NEW;
END;
$$;

-- Create trigger for new user registration
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_farms_updated_at BEFORE UPDATE ON public.farms FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_sensors_updated_at BEFORE UPDATE ON public.sensors FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_irrigation_updated_at BEFORE UPDATE ON public.irrigation_schedules FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for sensors and sensor_readings
ALTER PUBLICATION supabase_realtime ADD TABLE public.sensors;
ALTER PUBLICATION supabase_realtime ADD TABLE public.sensor_readings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.weather_alerts;