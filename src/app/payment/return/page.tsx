"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthGuard } from "@/app/components/AuthGuard";
import { fetchRechargeOrder } from "@/lib/billing";

function PaymentResult() {
  const [message, setMessage] = useState("正在确认支付结果…");
  const [paid, setPaid] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let count = 0;
    const query = new URLSearchParams(window.location.search);
    const orderNo = query.get("orderNo") || query.get("out_trade_no") || sessionStorage.getItem("xhs_pending_order");
    if (!orderNo) {
      setMessage("未找到待查询的订单，请进入会员中心查看充值结果。");
      return;
    }
    async function poll() {
      try {
        const order = await fetchRechargeOrder(orderNo!, controller.signal);
        if (controller.signal.aborted) return;
        if (order.status === 1) {
          setPaid(true);
          setMessage("充值成功，会员与视频额度已到账。");
          sessionStorage.removeItem("xhs_pending_order");
          return;
        }
        if (order.status === 2) {
          setMessage("订单已关闭，请进入会员中心重新下单。");
          return;
        }
        if (++count >= 30) {
          setMessage("暂未收到支付确认。已支付的订单会在支付宝通知后到账，可以稍后重新查询。");
          return;
        }
        setMessage("等待支付宝确认支付，请稍候…");
        timer = setTimeout(poll, 2000);
      } catch (error) {
        if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : "查询支付结果失败");
      }
    }
    void poll();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [attempt]);
  return <main className="mx-auto min-h-screen max-w-2xl px-4 py-12">
    <div className="panel"><h1 className="text-2xl font-semibold">{paid ? "充值成功" : "支付结果"}</h1><p role="status" className="mt-4 text-base leading-7 text-ink/75">{message}</p>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/membership" className="primary-button">查看会员权益</Link><Link href="/" className="secondary-button">返回控制台</Link>{!paid && <button type="button" className="secondary-button" onClick={() => setAttempt(value => value + 1)}>重新查询</button>}</div>
    </div>
  </main>;
}

export default function PaymentReturnPage() {
  return <AuthGuard><PaymentResult /></AuthGuard>;
}