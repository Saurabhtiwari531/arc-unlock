import { NextRequest, NextResponse } from "next/server";
import { getContent, publicView } from "@/lib/content";
import { paymentRequiredResponse, settlePayment } from "@/lib/x402-server";

/**
 * GET /api/unlock/:id
 *   - no payment-signature  -> 402 + payment requirements (in PAYMENT-REQUIRED header)
 *   - valid payment         -> 200 + the unlocked content body
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const item = getContent(id);
  if (!item) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const paymentSignature = req.headers.get("payment-signature");
  const resource = `/api/unlock/${id}`;

  if (!paymentSignature) {
    const { status, header } = paymentRequiredResponse(item.price, resource);
    return new NextResponse(JSON.stringify({ item: publicView(item) }), {
      status,
      headers: {
        "Content-Type": "application/json",
        "PAYMENT-REQUIRED": header,
      },
    });
  }

  const result = await settlePayment(paymentSignature, item.price);
  if (!result.ok) {
    return NextResponse.json(
      { error: "payment failed", reason: result.reason },
      { status: 402 },
    );
  }

  const settleHeader = Buffer.from(
    JSON.stringify({
      success: true,
      transaction: result.transaction,
      payer: result.payer,
      network: "eip155:5042002",
    }),
  ).toString("base64");

  return new NextResponse(
    JSON.stringify({
      id: item.id,
      title: item.title,
      kind: item.kind,
      body: item.body,
      paidWith: item.price,
      transaction: result.transaction,
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "PAYMENT-RESPONSE": settleHeader,
      },
    },
  );
}
