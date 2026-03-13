export interface BillingRequest {
    projectId: string;
    amount: number;
    description: string;
    customerEmail: string;
}

export interface BillingResponse {
    billingId: string;
    url: string;
    status: "pending" | "paid";
}

export async function createBilling(data: BillingRequest): Promise<BillingResponse> {
    // Mock AbacatePay API call
    console.log("Creating AbacatePay billing for:", data);

    // In real implementation:
    // const response = await fetch("https://api.abacatepay.com/v1/billing/create", { ... })

    return {
        billingId: `bill_${Math.random().toString(36).substr(2, 9)}`,
        url: "https://abacatepay.com/pay/mock_checkout",
        status: "pending",
    };
}

export async function checkBillingStatus(billingId: string): Promise<"pending" | "paid"> {
    // Mock status check
    return "pending";
}
