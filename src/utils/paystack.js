import axios from "axios";

const paystack = axios.create({
  baseURL: "https://api.paystack.co",
  headers: {
    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
    "Content-Type": "application/json",
  },
});

export async function initializeTransaction({ email, amount, reference, metadata }) {
  const { data } = await paystack.post("/transaction/initialize", {
    email,
    amount: Math.round(amount * 100),
    reference,
    metadata,
    callback_url: `${process.env.CLIENT_URL}/order-success?ref=${reference}`,
  });
  return data;
}

export async function verifyTransaction(reference) {
  const { data } = await paystack.get(`/transaction/verify/${encodeURIComponent(reference)}`);
  return data;
}

export default paystack;
