export interface PaymentDetails {
  name: string;
  email: string;
  phone: string;
  exam: "AMC 1" | "NCLEX RN";
  paymentPlan: "installments" | "full";
  amount: number;
}

export interface PaymentResponse {
  success: boolean;
  orderId?: string;
  key?: string;
  error?: string;
}

export async function processPayment(paymentDetails: PaymentDetails): Promise<PaymentResponse> {
  try {
    // Call backend to create Razorpay order
    const response = await fetch('http://localhost:5000/api/create-order', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: paymentDetails.name,
        email: paymentDetails.email,
        phone: paymentDetails.phone,
        exam: paymentDetails.exam,
        paymentOption: paymentDetails.paymentPlan,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to create order');
    }

    return {
      success: true,
      orderId: data.orderId,
      key: data.key,
    };
  } catch (error) {
    console.error('Payment error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown payment error',
    };
  }
}

export function openRazorpayCheckout(
  orderId: string,
  key: string,
  paymentDetails: PaymentDetails,
  onSuccess: (response: any) => void,
  onFailure: (error: any) => void
) {
  const options = {
    key,
    amount: paymentDetails.amount * 100,
    currency: 'INR',
    name: 'DRG Coaching',
    description: `Pre-booking for ${paymentDetails.exam}`,
    order_id: orderId,
    prefill: {
      name: paymentDetails.name,
      email: paymentDetails.email,
      contact: paymentDetails.phone,
    },
    theme: {
      color: '#000000',
    },
    handler: onSuccess,
    modal: {
      ondismiss: onFailure,
    },
  };

  const rzp = new (window as any).Razorpay(options);
  rzp.open();
}
