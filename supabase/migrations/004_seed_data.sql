-- Seed data for CHRIS TECH PayFlow
-- Run this after creating your admin user in Supabase Auth

-- Insert company settings
INSERT INTO settings (key, value, category, description) VALUES
('company_name', 'CHRIS TECH', 'company', 'Company name'),
('brand_name', 'CHRIS TECH PayFlow', 'company', 'Brand name'),
('company_email', 'info@christech.com', 'company', 'Company email'),
('company_phone', '+234 800 000 0000', 'company', 'Company phone'),
('company_website', 'https://christech.com', 'company', 'Company website'),
('company_address', '123 Business Street, Lagos, Nigeria', 'company', 'Company address'),
('default_currency', 'NGN', 'company', 'Default currency'),
('timezone', 'Africa/Lagos', 'company', 'Timezone'),
('invoice_prefix', 'INV-', 'documents', 'Invoice number prefix'),
('receipt_prefix', 'RCT-', 'documents', 'Receipt number prefix'),
('invoice_starting_number', '1', 'documents', 'Starting invoice number'),
('receipt_starting_number', '1', 'documents', 'Starting receipt number'),
('invoice_footer', 'Thank you for your business!', 'documents', 'Invoice footer text'),
('receipt_footer', 'Payment processed successfully', 'documents', 'Receipt footer text'),
('notify_payment_success', 'true', 'notifications', 'Send payment success emails'),
('notify_payment_failed', 'true', 'notifications', 'Send payment failed emails'),
('notify_weekly_summary', 'false', 'notifications', 'Send weekly revenue summary'),
('notify_monthly_summary', 'true', 'notifications', 'Send monthly revenue summary')
ON CONFLICT (key) DO NOTHING;

-- Note: Admin users must be created manually after setting up Supabase Auth
-- Use the SQL below to insert your admin user after creating them in Supabase Auth:
-- INSERT INTO admin_users (user_id, email, full_name, role, is_active)
-- VALUES ('your-user-id-from-auth', 'admin@christech.com', 'Admin User', 'admin', true);

-- Sample payment links (these will be created through the UI)
-- INSERT INTO payment_links (title, description, slug, amount, currency, customer_name, customer_email, customer_phone, allow_custom_amount, min_amount, max_amount, success_url, cancel_url, notes, is_active, created_by) VALUES
-- ('Service Payment', 'Payment for consulting services', 'service-payment', 50000, 'NGN', NULL, NULL, NULL, false, NULL, NULL, NULL, NULL, 'Initial service payment link', true, 'your-admin-user-id');

-- Sample customers (these will be auto-created after payments)
-- No manual insertion needed - customers are created automatically when payments are processed
