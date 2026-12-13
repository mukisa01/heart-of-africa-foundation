import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.MARZPAY_API_KEY;
    const apiSecret = process.env.MARZPAY_API_SECRET;

    if (!apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "Payment configuration is missing." },
        { status: 500 }
      );
    }

    const body = await request.json();

    const amount = Number(body.amount);
    const phoneNumber = String(body.phone_number || "").trim();
    const method = String(body.method || "mobile_money");

    if (!Number.isFinite(amount) || amount < 100) {
      return NextResponse.json(
        { error: "The minimum donation is UGX 100." },
        { status: 400 }
      );
    }

    if (method === "mobile_money" && !/^\+256\d{9}$/.test(phoneNumber)) {
      return NextResponse.json(
        { error: "Enter a valid Ugandan phone number, e.g. +256712345678." },
        { status: 400 }
      );
    }

    const payload: Record<string, unknown> = {
      amount,
      country: "UG",
      reference: randomUUID(),
      description: "Donation to Heart of Africa Foundation",
    };

    if (method === "mobile_money") {
      payload.phone_number = phoneNumber;
    } else if (method === "card") {
      payload.method = "card";
    } else {
      return NextResponse.json(
        { error: "Unsupported payment method." },
        { status: 400 }
      );
    }

    if (process.env.MARZPAY_CALLBACK_URL) {
      payload.callback_url = process.env.MARZPAY_CALLBACK_URL;
    }

    const credentials = Buffer.from(
      `${apiKey}:${apiSecret}`
    ).toString("base64");

    const response = await fetch(
      "https://wallet.wearemarz.com/api/v1/collect-money",
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${credentials}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: result.message || "Payment request failed." },
        { status: response.status }
      );
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Something went wrong while processing the donation." },
      { status: 500 }
    );
  }
}