import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/client';
import { requireAdmin } from '@/lib/supabase/server';

// @ts-ignore
const paystack = require('paystack')(process.env.PAYSTACK_SECRET_KEY);

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin();
    
    const supabase = await createServerClient();
    const providerId = params.id;

    // Fetch provider details
    const { data: provider, error: providerError } = await supabase
      .from('payment_providers')
      .select('*')
      .eq('id', providerId)
      .single();

    if (providerError || !provider) {
      return NextResponse.json(
        { error: 'Provider not found' },
        { status: 404 }
      );
    }

    let balance = 0;

    // Check balance based on provider type
    switch (provider.provider_type) {
      case 'paystack':
        balance = await checkPaystackBalance(provider);
        break;
      case 'payhero':
        balance = await checkPayheroBalance(provider);
        break;
      case 'mpesa':
        balance = await checkMpesaBalance(provider);
        break;
      default:
        return NextResponse.json(
          { error: 'Unsupported provider type' },
          { status: 400 }
        );
    }

    // Update provider balance in database
    const { error: updateError } = await supabase
      .from('payment_providers')
      .update({
        balance,
        last_balance_check: new Date().toISOString(),
      })
      .eq('id', providerId);

    if (updateError) {
      console.error('Failed to update provider balance:', updateError);
    }

    return NextResponse.json({
      balance,
      currency: provider.currency,
      last_checked: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Balance check error:', error);
    return NextResponse.json(
      { error: 'Failed to check balance' },
      { status: 500 }
    );
  }
}

async function checkPaystackBalance(provider: any): Promise<number> {
  try {
    const response = await paystack.balance.get();
    
    if (response.status && response.data) {
      // Find the balance in NGN
      const ngnBalance = response.data.find((b: any) => b.currency === 'NGN');
      return ngnBalance ? parseFloat(ngnBalance.balance) / 100 : 0; // Convert from kobo to Naira
    }
    
    return 0;
  } catch (error) {
    console.error('Paystack balance check error:', error);
    return 0;
  }
}

async function checkPayheroBalance(provider: any): Promise<number> {
  try {
    // Payhero API implementation
    // This is a placeholder - implement actual Payhero API call
    const response = await fetch('https://api.payhero.co.ke/v1/balance', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${provider.api_secret_key}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    return data.balance || 0;
  } catch (error) {
    console.error('Payhero balance check error:', error);
    return 0;
  }
}

async function checkMpesaBalance(provider: any): Promise<number> {
  try {
    // M-Pesa API implementation
    // This is a placeholder - implement actual M-Pesa API call
    const response = await fetch('https://api.safaricom.co.ke/mpesa/accountbalance/v1/query', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${provider.api_secret_key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        Initiator: provider.merchant_id,
        SecurityCredential: provider.api_secret_key,
        CommandID: 'AccountBalance',
        PartyA: provider.merchant_id,
        IdentifierType: '4',
        Remarks: 'Balance check',
        QueueTimeOutURL: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/mpesa/timeout`,
        ResultURL: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/mpesa/result`,
      }),
    });

    const data = await response.json();
    return data.Result?.AccountBalance?.Balance || 0;
  } catch (error) {
    console.error('M-Pesa balance check error:', error);
    return 0;
  }
}
