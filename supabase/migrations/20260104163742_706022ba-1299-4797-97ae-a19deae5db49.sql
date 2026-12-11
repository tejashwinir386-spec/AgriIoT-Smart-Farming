
-- Create livestock table
CREATE TABLE public.livestock (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  breed TEXT,
  age_months INTEGER,
  weight_kg NUMERIC,
  health_status TEXT DEFAULT 'healthy',
  location TEXT,
  rfid_tag TEXT,
  last_checkup_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create automation_rules table
CREATE TABLE public.automation_rules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  trigger_type TEXT NOT NULL,
  trigger_condition JSONB,
  action_type TEXT NOT NULL,
  action_config JSONB,
  is_active BOOLEAN DEFAULT true,
  last_triggered_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create crop_health_records table
CREATE TABLE public.crop_health_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  crop_name TEXT NOT NULL,
  health_score INTEGER CHECK (health_score >= 0 AND health_score <= 100),
  disease_detected TEXT,
  disease_confidence NUMERIC,
  recommendations TEXT,
  image_url TEXT,
  analyzed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  farm_id UUID REFERENCES public.farms(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  priority TEXT DEFAULT 'medium',
  is_read BOOLEAN DEFAULT false,
  action_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create reports table
CREATE TABLE public.reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  period_start DATE,
  period_end DATE,
  data JSONB,
  generated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.livestock ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_health_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Livestock policies
CREATE POLICY "Users can view livestock of their farms" ON public.livestock
  FOR SELECT USING (EXISTS (SELECT 1 FROM farms WHERE farms.id = livestock.farm_id AND farms.user_id = auth.uid()));

CREATE POLICY "Users can create livestock for their farms" ON public.livestock
  FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM farms WHERE farms.id = livestock.farm_id AND farms.user_id = auth.uid()));

CREATE POLICY "Users can update livestock of their farms" ON public.livestock
  FOR UPDATE USING (EXISTS (SELECT 1 FROM farms WHERE farms.id = livestock.farm_id AND farms.user_id = auth.uid()));

CREATE POLICY "Users can delete livestock of their farms" ON public.livestock
  FOR DELETE USING (EXISTS (SELECT 1 FROM farms WHERE farms.id = livestock.farm_id AND farms.user_id = auth.uid()));

-- Automation rules policies
CREATE POLICY "Users can view automation of their farms" ON public.automation_rules
  FOR SELECT USING (EXISTS (SELECT 1 FROM farms WHERE farms.id = automation_rules.farm_id AND farms.user_id = auth.uid()));

CREATE POLICY "Users can create automation for their farms" ON public.automation_rules
  FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM farms WHERE farms.id = automation_rules.farm_id AND farms.user_id = auth.uid()));

CREATE POLICY "Users can update automation of their farms" ON public.automation_rules
  FOR UPDATE USING (EXISTS (SELECT 1 FROM farms WHERE farms.id = automation_rules.farm_id AND farms.user_id = auth.uid()));

CREATE POLICY "Users can delete automation of their farms" ON public.automation_rules
  FOR DELETE USING (EXISTS (SELECT 1 FROM farms WHERE farms.id = automation_rules.farm_id AND farms.user_id = auth.uid()));

-- Crop health policies
CREATE POLICY "Users can view crop health of their farms" ON public.crop_health_records
  FOR SELECT USING (EXISTS (SELECT 1 FROM farms WHERE farms.id = crop_health_records.farm_id AND farms.user_id = auth.uid()));

CREATE POLICY "Users can create crop health for their farms" ON public.crop_health_records
  FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM farms WHERE farms.id = crop_health_records.farm_id AND farms.user_id = auth.uid()));

CREATE POLICY "Users can delete crop health of their farms" ON public.crop_health_records
  FOR DELETE USING (EXISTS (SELECT 1 FROM farms WHERE farms.id = crop_health_records.farm_id AND farms.user_id = auth.uid()));

-- Notifications policies
CREATE POLICY "Users can view their notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their notifications" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their notifications" ON public.notifications
  FOR DELETE USING (auth.uid() = user_id);

-- Reports policies
CREATE POLICY "Users can view reports of their farms" ON public.reports
  FOR SELECT USING (EXISTS (SELECT 1 FROM farms WHERE farms.id = reports.farm_id AND farms.user_id = auth.uid()));

CREATE POLICY "Users can create reports for their farms" ON public.reports
  FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM farms WHERE farms.id = reports.farm_id AND farms.user_id = auth.uid()));

CREATE POLICY "Users can delete reports of their farms" ON public.reports
  FOR DELETE USING (EXISTS (SELECT 1 FROM farms WHERE farms.id = reports.farm_id AND farms.user_id = auth.uid()));

-- Add triggers for updated_at
CREATE TRIGGER update_livestock_updated_at BEFORE UPDATE ON public.livestock
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_automation_rules_updated_at BEFORE UPDATE ON public.automation_rules
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
