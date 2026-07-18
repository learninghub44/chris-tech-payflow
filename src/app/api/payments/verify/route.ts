import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/client';

// @ts-ignore - Paystack types not available
const paystack = require('paystack');

const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;

export async function POST(request: NextRequest) {
  try {
    const { reference } = await request.json();

    if (!reference) {
      return NextResponse.json(
        { error: 'Reference is required' },
        { status: 400 }
      );
    }

    // Verify payment with Paystack
    const paystackClient = paystack(paystackSecretKey);
    const verification = await paystackClient.transaction.verify(reference);

    if (!verification.status) {
      return NextResponse.json(
        { error: 'Payment verification failed' },
        { status: 400 }
      );
    }

    const paymentData = verification.data;

    // Update payment in database
    const supabase = await createServerClient();

    // Check if payment already exists
    const { data: existingPayment } = await supabase
      .from('payments')
      .select('*')
      .eq('reference', reference)
      .single();

    if (existingPayment) {
      return NextResponse.json({ success: true, payment: existingPayment });
    }

    // Create or update customer
    let customerId = null;
    if (paymentData.customer) {
      const { data: customer } = await supabase
        .from('customers')
        .upsert({
          email: paymentData.customer.email,
          full_name: paymentData.customer?.first_name 
            ? `${paymentData.customer.first_name} ${paymentData.customer.last_name || ''}`
            : null,
          phone: paymentData.customer?.phone || null,
          total_payments: 1,
          total_amount: paymentData.amount / 100,
          last_payment_date: new Date().toISOString(),
        })
        .select()
        .single();

      customerId = customer?.id;
    }

    // Create payment record
    const { data: payment } = await supabase
      .from('payments')
      .insert({
        reference,
        amount: paymentData.amount / 100,
        currency: paymentData.currency,
        customer_id: customerId,
        customer_name: paymentData.customer?.metadata?.name || null,
        customer_email: paymentData.customer?.email || null,
        customer_phone: paymentData.customer?.phone || null,
        payment_method: paymentData.channel,
        gateway_response: paymentData,
        status: 'success',
        paid_at: paymentData.paid_at || new Date().toISOString(),
      })
      .select()
      .single();

    // Create transaction record
    const { data: transaction } = await supabase
      .from('transactions')
      .insert({
        payment_id: payment?.id,
        reference,
        amount: paymentData.amount / 100,
        currency: paymentData.currency,
        customer_id: customerId,
        payment_method: paymentData.channel,
        gateway_response: paymentData,
        status: 'success',
      })
      .select()
      .single();

    // Generate receipt
    const receiptNumber = `RCT-${Date.now()}`;
    const { data: receipt } = await supabase
      .from('receipts')
      .insert({
        receipt_number: receiptNumber,
        payment_id: payment?.id,
        transaction_id: transaction?.id,
        customer_name: paymentData.customer?.metadata?.name || null,
        amount: paymentData.amount / 100,
        currency: paymentData.currency,
        payment_method: paymentData.channel,
        date: new Date().toISOString(),
        status: 'success',
      })
      .select()
      .single();

    // Update payment link usage count
    if (paymentData.metadata?.payment_link_id) {
      const { data: linkData } = await supabase
        .from('payment_links')
        .select('usage_count')
        .eq('id', paymentData.metadata.payment_link_id)
        .single();
      
      if (linkData) {
        await supabase
          .from('payment_links')
          .update({ usage_count: (linkData.usage_count || 0) + 1 })
          .eq('id', paymentData.metadata.payment_link_id);
      }
    }

    return NextResponse.json({
      success: true,
      payment,
      transaction,
      receipt,
    });
  } catch (error: any) {
    console.error('Payment verification error:', error);
    return NextResponse.json(
      { error: error.message || 'Payment verification failed' },
      { status: 500 }
    );
  }
}
