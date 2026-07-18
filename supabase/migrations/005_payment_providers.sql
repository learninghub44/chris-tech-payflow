-- Add payment providers support
-- This migration adds support for multiple payment gateways/providers

-- Create payment_providers table
CREATE TABLE IF NOT EXISTS payment_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  provider_type VARCHAR(50) NOT NULL, -- 'paystack', 'payhero', 'mpesa', 'flutterwave', etc.
  logo_url TEXT,
  api_public_key TEXT,
  api_secret_key TEXT,
  api_environment VARCHAR(20) DEFAULT 'test', -- 'test' or 'live'
  webhook_secret TEXT,
  merchant_id TEXT,
  is_active BOOLEAN DEFAULT true,
  is_default BOOLEAN DEFAULT false,
  balance DECIMAL(20, 2) DEFAULT 0,
  currency VARCHAR(3) DEFAULT 'NGN',
  last_balance_check TIMESTAMP WITH TIME ZONE,
  config JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add index on slug
CREATE INDEX IF NOT EXISTS idx_payment_providers_slug ON payment_providers(slug);
CREATE INDEX IF NOT EXISTS idx_payment_providers_is_active ON payment_providers(is_active);

-- Add provider_id to payment_links table
ALTER TABLE payment_links ADD COLUMN IF NOT EXISTS provider_id UUID REFERENCES payment_providers(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_payment_links_provider_id ON payment_links(provider_id);

-- Add provider_id to payments table
ALTER TABLE payments ADD COLUMN IF NOT EXISTS provider_id UUID REFERENCES payment_providers(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_payments_provider_id ON payments(provider_id);

-- Add provider_id to transactions table
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS provider_id UUID REFERENCES payment_providers(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_transactions_provider_id ON transactions(provider_id);

-- Update trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_payment_providers_updated_at
  BEFORE UPDATE ON payment_providers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies for payment_providers
ALTER TABLE payment_providers ENABLE ROW LEVEL SECURITY;

-- Only admins can view payment providers
CREATE POLICY "Admins can view payment providers"
  ON payment_providers FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = auth.uid()
      AND admin_users.is_active = true
    )
  );

-- Only admins can insert payment providers
CREATE POLICY "Admins can insert payment providers"
  ON payment_providers FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = auth.uid()
      AND admin_users.is_active = true
    )
  );

-- Only admins can update payment providers
CREATE POLICY "Admins can update payment providers"
  ON payment_providers FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = auth.uid()
      AND admin_users.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = auth.uid()
      AND admin_users.is_active = true
    )
  );

-- Only admins can delete payment providers
CREATE POLICY "Admins can delete payment providers"
  ON payment_providers FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = auth.uid()
      AND admin_users.is_active = true
    )
  );

-- Insert default providers
INSERT INTO payment_providers (name, slug, provider_type, is_default, config) VALUES
('Paystack', 'paystack', 'paystack', true, '{"supported_currencies": ["NGN", "GHS", "KES", "USD", "EUR", "GBP"], "supports_card": true, "supports_bank_transfer": true, "supports_ussd": true}'),
('Payhero', 'payhero', 'payhero', false, '{"supported_currencies": ["NGN"], "supports_card": true, "supports_bank_transfer": true}'),
('M-Pesa', 'mpesa', 'mpesa', false, '{"supported_currencies": ["KES"], "supports_mobile_money": true}')
ON CONFLICT (slug) DO NOTHING;
