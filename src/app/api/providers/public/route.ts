import { NextResponse } from 'next/server';
import { getPublicActiveProviders } from '@/lib/payments';

export async function GET() {
  try {
    const providers = await getPublicActiveProviders();
    return NextResponse.json({ providers });
  } catch (error: any) {
    console.error('Failed to load public providers:', error);
    return NextResponse.json({ error: 'Failed to load payment providers' }, { status: 500 });
  }
}
