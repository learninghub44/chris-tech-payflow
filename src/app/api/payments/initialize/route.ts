import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/client';

// @ts-ignore - Paystack types not available
const paystack = require('paystack');

const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;

export async function POST(request: NextRequest) {
  try {
    const { amount, email, metadata } = await request.json();

    if (!amount || !email) {
      return NextResponse.json(
        { error: 'Amount and email are required' },
        { status: 400 }
      );
    }

    // Initialize payment with Paystack
    const paystackClient = paystack(paystackSecretKey);
    const amountInKobo = amount * 100;

    const initialization = await paystackClient.transaction.initialize({
      amount: amountInKobo,
      email,
      currency: 'NGN',
      metadata: metadata || {},
      callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/pay/callback`,
    });

    if (!initialization.status) {
      return NextResponse.json(
        { error: 'Payment initialization failed' },
        { status: 400 }
      );
    }

    // Create pending payment record
    const supabase = await createServerClient();
    const reference = initialization.data.reference;

    await supabase.from('payments').insert({
      reference,
      amount,
      currency: 'NGN',
      customer_email: email,
      gateway_response: initialization.data,
      status: 'pending',
    });

    return NextResponse.json({
      success: true,
      authorization_url: initialization.data.authorization_url,
      reference,
    });
  } catch (error: any) {
    console.error('Payment initialization error:', error);
    return NextResponse.json(
      { error: error.message || 'Payment initialization failed' },
      { status: 500 }
    );
  }
}
