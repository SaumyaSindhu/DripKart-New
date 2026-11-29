import React, { useEffect, useState } from "react";
import { useLocation, Link } from "react-router";
import { useCart } from "../hook/useCart";

const tokens = {
  surface: "#fbf9f6",
  surfaceLow: "#f5f3f0",
  surfaceHigh: "#eae8e5",
  surfaceHighest: "#e4e2df",
  onSurface: "#1b1c1a",
  onSurfaceVariant: "#4d463a",
  secondary: "#7A6E63",
  muted: "#B5ADA3",
  primary: "#C9A96E",
  primaryDark: "#745a27",
  outlineVariant: "#d0c5b5",
  outline: "#7f7668",
};

const serif = { fontFamily: "'Cormorant Garamond', serif" };

const formatCurrency = (amount, currency = "INR") =>
  `${currency} ${Number(amount).toLocaleString("en-IN")}`;

const formatDate = (iso) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/* Page frame: fonts + background, shared by every state */
const Shell = ({ children }) => (
  <>
    <link
      href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
      rel="stylesheet"
    />
    <div
      className="min-h-screen pb-24 selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: tokens.surface,
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <main className="pt-12 lg:pt-20 px-6 md:px-12 lg:px-24 max-w-7xl mx-auto">
        {children}
      </main>
    </div>
  </>
);

/* Used for "no order", "not found", "sign in", "error" and "not paid" */
const Message = ({ eyebrow, title, text, reference, children }) => (
  <div className="max-w-xl space-y-6 py-12">
    <span
      className="uppercase tracking-[0.2em] text-[10px]"
      style={{ color: tokens.secondary }}
    >
      {eyebrow}
    </span>
    <h1
      className="text-4xl md:text-6xl leading-tight font-light"
      style={{ ...serif, color: tokens.onSurface }}
    >
      {title}
    </h1>
    <p className="leading-relaxed" style={{ color: tokens.onSurfaceVariant }}>
      {text}
    </p>
    {reference && (
      <p
        className="text-sm uppercase tracking-widest"
        style={{ color: tokens.outline }}
      >
        Reference:{" "}
        <span style={{ color: tokens.primaryDark }}>#{reference}</span>
      </p>
    )}
    <div className="flex flex-wrap gap-4 pt-4">{children}</div>
  </div>
);

const PrimaryLink = ({ to, children }) => (
  <Link
    to={to}
    className="py-4 px-8 text-center text-xs uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#1b1c1a]"
    style={{ backgroundColor: tokens.primaryDark }}
  >
    {children}
  </Link>
);

const GhostLink = ({ to, children }) => (
  <Link
    to={to}
    className="py-4 px-8 text-center text-xs uppercase tracking-[0.2em] border transition-colors duration-300 hover:bg-[#f5f3f0]"
    style={{ borderColor: tokens.outline, color: tokens.onSurface }}
  >
    {children}
  </Link>
);

const Skeleton = () => (
  <div
    className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start"
    aria-hidden="true"
  >
    <div className="lg:col-span-7 space-y-8">
      <div className="skeleton h-14 w-14 rounded-full" />
      <div className="skeleton h-3 w-40" />
      <div className="skeleton h-16 w-4/5" />
      <div className="skeleton h-40 w-full" />
    </div>
    <div className="lg:col-span-5 space-y-6">
      <div className="skeleton h-6 w-40" />
      <div className="skeleton h-24 w-full" />
      <div className="skeleton h-14 w-full" />
    </div>
  </div>
);

/* The receipt itself. It only shows data, so it is easy to test on its own. */
export const OrderReceipt = ({ order }) => {
  const count = order.items.reduce(
    (sum, item) => sum + (item.quantity || 0),
    0,
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
      {/* Left: confirmation + items */}
      <div className="lg:col-span-7 space-y-12">
        <section className="space-y-6">
          <span
            className="pop-in inline-flex items-center justify-center w-14 h-14 rounded-full"
            style={{ backgroundColor: "#4a7c59" }}
            aria-hidden="true"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path className="check-draw" d="M5 13l4 4L19 7" />
            </svg>
          </span>
          <div>
            <span
              className="uppercase tracking-[0.2em] text-[10px]"
              style={{ color: tokens.secondary }}
            >
              Payment received
            </span>
          </div>
          <h1
            className="text-5xl md:text-7xl leading-tight font-light tracking-tight"
            style={{ ...serif, color: tokens.onSurface }}
          >
            {count === 1 ? (
              <>
                A piece of our <br />
                <i className="italic">Atelier</i> is yours.
              </>
            ) : (
              <>
                Pieces of our <br />
                <i className="italic">Atelier</i> are yours.
              </>
            )}
          </h1>
          <div className="space-y-2 mt-6">
            <p
              className="text-sm uppercase tracking-widest"
              style={{ color: tokens.outline }}
            >
              Order Reference
            </p>
            <p
              className="text-2xl break-all"
              style={{ ...serif, color: tokens.primaryDark }}
            >
              #{order.orderId}
            </p>
          </div>
        </section>

        <section
          className="p-8 md:p-12 space-y-8"
          style={{ backgroundColor: tokens.surfaceLow }}
        >
          <h3
            className="text-xl pb-4"
            style={{
              ...serif,
              borderBottom: `1px solid ${tokens.outlineVariant}`,
            }}
          >
            Order Summary
          </h3>

          <div className="space-y-8">
            {order.items.map((item) => {
              const options = Object.values(item.attributes || {}).join(" / ");
              return (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="flex gap-6 items-center"
                >
                  <div
                    className="w-24 h-32 flex-shrink-0 overflow-hidden"
                    style={{ backgroundColor: tokens.surfaceHigh }}
                  >
                    {item.image && (
                      <img
                        className="w-full h-full object-cover"
                        src={item.image}
                        alt={item.title}
                      />
                    )}
                  </div>
                  <div className="flex-grow space-y-1 min-w-0">
                    <h4 className="text-lg" style={serif}>
                      <Link
                        to={`/product/${item.productId}`}
                        className="transition-colors hover:text-[#C9A96E]"
                      >
                        {item.title}
                      </Link>
                    </h4>
                    {options && (
                      <p
                        className="text-sm uppercase tracking-tighter"
                        style={{ color: tokens.outline }}
                      >
                        {options}
                      </p>
                    )}
                    <p className="text-sm" style={{ color: tokens.secondary }}>
                      Qty {item.quantity} ·{" "}
                      {formatCurrency(item.price.amount, item.price.currency)}{" "}
                      each
                    </p>
                  </div>
                  <p className="font-semibold whitespace-nowrap">
                    {formatCurrency(
                      item.price.amount * item.quantity,
                      item.price.currency,
                    )}
                  </p>
                </div>
              );
            })}
          </div>

          <div
            className="pt-6"
            style={{ borderTop: `1px solid ${tokens.outlineVariant}` }}
          >
            <div className="flex justify-between text-lg" style={serif}>
              <span>Total paid</span>
              <span style={{ color: tokens.primaryDark }}>
                {formatCurrency(order.total.amount, order.total.currency)}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Right: payment details + actions */}
      <div className="lg:col-span-5 lg:sticky lg:top-40 space-y-12 mt-12 lg:mt-0">
        <div className="space-y-4">
          <h3 className="text-xl italic" style={serif}>
            Payment Details
          </h3>
          <dl className="text-sm" style={{ color: tokens.onSurfaceVariant }}>
            {[
              ["Status", "Paid"],
              ["Date", formatDate(order.createdAt)],
              ["Payment ID", order.paymentId],
              ["Items", String(count)],
            ]
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-6 py-3"
                  style={{ borderBottom: `1px solid ${tokens.surfaceHighest}` }}
                >
                  <dt
                    className="uppercase tracking-widest text-[11px]"
                    style={{ color: tokens.outline }}
                  >
                    {label}
                  </dt>
                  <dd className="text-right break-all">{value}</dd>
                </div>
              ))}
          </dl>
        </div>

        <div className="flex flex-col gap-4">
          <PrimaryLink to="/shop">Continue Shopping</PrimaryLink>
          <GhostLink to="/">Back to Home</GhostLink>
        </div>

        <p
          className="text-[10px] uppercase tracking-widest leading-loose pt-8"
          style={{
            color: tokens.outline,
            borderTop: `1px solid ${tokens.outlineVariant}40`,
          }}
        >
          Keep the order reference above. It identifies this purchase if you
          ever need to contact us.
        </p>
      </div>
    </div>
  );
};

const OrderSuccess = () => {
  const { search } = useLocation();
  const orderId = new URLSearchParams(search).get("order_id");
  const { handleGetOrder, handleGetCart } = useCart();

  // status: loading | ready | notfound | signin | error   (no order_id in the URL is handled below)
  const [state, setState] = useState({ status: "loading", order: null });

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;

    handleGetOrder(orderId)
      .then((order) => {
        if (!cancelled) setState({ status: "ready", order });
      })
      .catch((err) => {
        if (cancelled) return;
        const code = err?.response?.status;
        setState({
          status:
            code === 401
              ? "signin"
              : code === 404 || code === 400
                ? "notfound"
                : "error",
          order: null,
        });
      });

    // a paid cart order empties the cart on the server: refresh it so the navbar badge is right
    handleGetCart().catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  if (!orderId) {
    return (
      <Shell>
        <Message
          eyebrow="Order"
          title="No order to show."
          text="This page shows the receipt for a purchase you just made. Open it from the payment confirmation, or keep shopping."
        >
          <PrimaryLink to="/shop">Continue Shopping</PrimaryLink>
        </Message>
      </Shell>
    );
  }

  if (state.status === "loading")
    return (
      <Shell>
        <Skeleton />
      </Shell>
    );

  if (state.status === "signin") {
    return (
      <Shell>
        <Message
          eyebrow="Order"
          title="Please sign in."
          text="Sign in to the account you used for this purchase to see its receipt."
        >
          <PrimaryLink to="/login">Sign In</PrimaryLink>
        </Message>
      </Shell>
    );
  }

  if (state.status === "notfound") {
    return (
      <Shell>
        <Message
          eyebrow="Order"
          title="We couldn't find this order."
          text="It may belong to a different account, or the link is incomplete."
          reference={orderId}
        >
          <PrimaryLink to="/shop">Continue Shopping</PrimaryLink>
        </Message>
      </Shell>
    );
  }

  if (state.status === "error") {
    return (
      <Shell>
        <Message
          eyebrow="Order"
          title="Something went wrong."
          text="We couldn't load your order just now. Your payment is not affected."
          reference={orderId}
        >
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="py-4 px-8 text-xs uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#1b1c1a]"
            style={{ backgroundColor: tokens.primaryDark }}
          >
            Try Again
          </button>
          <GhostLink to="/">Back to Home</GhostLink>
        </Message>
      </Shell>
    );
  }

  // the order exists but the payment was not confirmed: never show a success page for it
  if (state.order.status !== "paid") {
    return (
      <Shell>
        <Message
          eyebrow={`Payment ${state.order.status}`}
          title="Payment not confirmed."
          text="We have no confirmed payment for this order yet. If money left your account, please keep the reference below and contact us."
          reference={state.order.orderId}
        >
          <PrimaryLink to="/cart">Back to Cart</PrimaryLink>
          <GhostLink to="/shop">Continue Shopping</GhostLink>
        </Message>
      </Shell>
    );
  }

  return (
    <Shell>
      <OrderReceipt order={state.order} />
    </Shell>
  );
};

export default OrderSuccess;
