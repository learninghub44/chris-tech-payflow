-- Enable Row Level Security
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;

-- Admin Users Policies
CREATE POLICY "Admins can view all admin users" ON admin_users
    FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can insert admin users" ON admin_users
    FOR INSERT WITH CHECK (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can update admin users" ON admin_users
    FOR UPDATE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can delete admin users" ON admin_users
    FOR DELETE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

-- Customers Policies
CREATE POLICY "Admins can view all customers" ON customers
    FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can insert customers" ON customers
    FOR INSERT WITH CHECK (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can update customers" ON customers
    FOR UPDATE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can delete customers" ON customers
    FOR DELETE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

-- Payment Links Policies
CREATE POLICY "Admins can view all payment links" ON payment_links
    FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can insert payment links" ON payment_links
    FOR INSERT WITH CHECK (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can update payment links" ON payment_links
    FOR UPDATE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can delete payment links" ON payment_links
    FOR DELETE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Public can view active payment links by slug" ON payment_links
    FOR SELECT USING (is_active = true);

-- Payments Policies
CREATE POLICY "Admins can view all payments" ON payments
    FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can insert payments" ON payments
    FOR INSERT WITH CHECK (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can update payments" ON payments
    FOR UPDATE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can delete payments" ON payments
    FOR DELETE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

-- Transactions Policies
CREATE POLICY "Admins can view all transactions" ON transactions
    FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can insert transactions" ON transactions
    FOR INSERT WITH CHECK (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can update transactions" ON transactions
    FOR UPDATE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can delete transactions" ON transactions
    FOR DELETE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

-- Invoices Policies
CREATE POLICY "Admins can view all invoices" ON invoices
    FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can insert invoices" ON invoices
    FOR INSERT WITH CHECK (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can update invoices" ON invoices
    FOR UPDATE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can delete invoices" ON invoices
    FOR DELETE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

-- Receipts Policies
CREATE POLICY "Admins can view all receipts" ON receipts
    FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can insert receipts" ON receipts
    FOR INSERT WITH CHECK (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can update receipts" ON receipts
    FOR UPDATE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can delete receipts" ON receipts
    FOR DELETE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

-- Notifications Policies
CREATE POLICY "Users can view their own notifications" ON notifications
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own notifications" ON notifications
    FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own notifications" ON notifications
    FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own notifications" ON notifications
    FOR DELETE USING (user_id = auth.uid());

-- Webhook Events Policies
CREATE POLICY "Service role can view webhook events" ON webhook_events
    FOR SELECT USING (auth.role() = 'service_role');

CREATE POLICY "Service role can insert webhook events" ON webhook_events
    FOR INSERT WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Service role can update webhook events" ON webhook_events
    FOR UPDATE USING (auth.role() = 'service_role');

CREATE POLICY "Admins can view webhook events" ON webhook_events
    FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

-- Audit Logs Policies
CREATE POLICY "Admins can view all audit logs" ON audit_logs
    FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Service role can insert audit logs" ON audit_logs
    FOR INSERT WITH CHECK (auth.role() = 'service_role');

-- Settings Policies
CREATE POLICY "Admins can view all settings" ON settings
    FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can insert settings" ON settings
    FOR INSERT WITH CHECK (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can update settings" ON settings
    FOR UPDATE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can delete settings" ON settings
    FOR DELETE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

-- Files Policies
CREATE POLICY "Admins can view all files" ON files
    FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can insert files" ON files
    FOR INSERT WITH CHECK (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can update files" ON files
    FOR UPDATE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));

CREATE POLICY "Admins can delete files" ON files
    FOR DELETE USING (auth.uid() IN (SELECT user_id FROM admin_users WHERE role = 'admin'));
