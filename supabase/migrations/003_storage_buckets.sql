-- Create storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('logos', 'logos', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']),
  ('receipts', 'receipts', false, 10485760, ARRAY['application/pdf']),
  ('invoices', 'invoices', false, 10485760, ARRAY['application/pdf']),
  ('attachments', 'attachments', false, 104857600, NULL)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for logos bucket
CREATE POLICY "Public can view logos" ON storage.objects
  FOR SELECT USING (bucket_id = 'logos');

CREATE POLICY "Admins can upload logos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'logos' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );

CREATE POLICY "Admins can update logos" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'logos' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );

CREATE POLICY "Admins can delete logos" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'logos' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );

-- Storage policies for receipts bucket
CREATE POLICY "Admins can view receipts" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'receipts' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );

CREATE POLICY "Admins can upload receipts" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'receipts' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );

CREATE POLICY "Admins can update receipts" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'receipts' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );

CREATE POLICY "Admins can delete receipts" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'receipts' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );

-- Storage policies for invoices bucket
CREATE POLICY "Admins can view invoices" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'invoices' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );

CREATE POLICY "Admins can upload invoices" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'invoices' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );

CREATE POLICY "Admins can update invoices" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'invoices' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );

CREATE POLICY "Admins can delete invoices" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'invoices' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );

-- Storage policies for attachments bucket
CREATE POLICY "Admins can view attachments" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'attachments' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );

CREATE POLICY "Admins can upload attachments" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'attachments' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );

CREATE POLICY "Admins can update attachments" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'attachments' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );

CREATE POLICY "Admins can delete attachments" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'attachments' AND 
    auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin')
  );
