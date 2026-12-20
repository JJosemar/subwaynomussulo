import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Upload, CheckCircle2, LockKeyhole } from "lucide-react";
import { checkoutProduct, validateReceipt } from "@/lib/checkout";

export const Route = createFileRoute("/checkout-verificacao-subway")({
  head: () => ({ meta: [
    { title: "Checkout — Verificação Subway Surf" },
    { name: "description", content: "Checkout Subway Surf com dados de contacto e seleção de comprovativo, sem armazenamento." },
    { property: "og:title", content: "Verificação Subway Surf — Checkout" },
    { property: "og:description", content: "Preencha os seus dados e selecione o comprovativo. Os dados não são enviados nem guardados." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: Checkout,
});

function Checkout() {
  const [step, setStep] = useState<1 | 2>(1);
  const [customer, setCustomer] = useState({ name: "", email: "", phone: "" });
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function continueToReceipt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setStep(2);
  }

  function submitReceipt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Selecione um comprovativo para continuar.");
      return;
    }
    const invalid = validateReceipt(file);
    setError(invalid);
    // Test-only form: never send customer fields or the receipt to a service.
    if (!invalid) setSubmitted(true);
  }

  return (
    <main className="subway-checkout">
      <div className="checkout-test-banner">VERIFICAÇÃO SUBWAY SURF</div>
      <div className="checkout-wrap">
        <header className="checkout-heading">
          <span className="checkout-kicker">SUBWAY SURF</span>
          <h1>{step === 1 ? "Finalize a sua verificação" : "Quase a terminar"}</h1>
          <p>{step === 1 ? "Preencha os seus dados para continuar." : "Agora, efetue o pagamento e selecione o comprovativo."}</p>
        </header>
        <section className="checkout-card" aria-labelledby="checkout-product">
          <div className="checkout-product-row">
            <img src="/images/NewYorkIcon.png" alt="Subway Surf" width={80} height={80} fetchPriority="high" />
            <div><span className="checkout-tag">RESUMO DO PEDIDO</span><h2 id="checkout-product">{checkoutProduct.name}</h2></div>
          </div>
          <div className="checkout-total"><span>Total</span><strong>{String(checkoutProduct.price).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} {checkoutProduct.currency}</strong></div>
        </section>
        <section className="checkout-card" aria-labelledby={step === 1 ? "customer-title" : "receipt-title"}>
          {submitted ? (
            <div className="checkout-success" role="status">
              <CheckCircle2 size={48} />
              <h2>Etapa concluída!</h2>
              <p>Os dados e o comprovativo não foram enviados nem guardados.</p>
            </div>
          ) : step === 1 ? (
            <form onSubmit={continueToReceipt} autoComplete="off">
              <h2 id="customer-title">Os seus dados</h2>
              <div className="checkout-fields">
                <label htmlFor="customer-name">Nome completo
                  <input id="customer-name" type="text" required minLength={2} maxLength={100} placeholder="O seu nome completo" value={customer.name} onChange={(event) => setCustomer((current) => ({ ...current, name: event.target.value }))} />
                </label>
                <label htmlFor="customer-email">Email
                  <input id="customer-email" type="email" required maxLength={254} placeholder="nome@exemplo.com" inputMode="email" value={customer.email} onChange={(event) => setCustomer((current) => ({ ...current, email: event.target.value }))} />
                </label>
                <label htmlFor="customer-phone">Número de telefone
                  <input id="customer-phone" type="tel" required minLength={7} maxLength={20} pattern="[+0-9 ()\\-]{7,20}" title="Introduza um número de telefone com 7 a 20 caracteres." placeholder="+244 900 000 000" inputMode="tel" value={customer.phone} onChange={(event) => setCustomer((current) => ({ ...current, phone: event.target.value }))} />
                </label>
              </div>
              <button className="checkout-button" type="submit" style={{ marginTop: "18px" }}>CONTINUAR</button>
              <p className="checkout-private"><LockKeyhole size={14} /> Os seus dados não são enviados nem guardados.</p>
            </form>
          ) : (
            <form onSubmit={submitReceipt} autoComplete="off">
              <div style={{ marginBottom: "22px" }}>
                <h2 id="receipt-title" style={{ marginBottom: "6px" }}>Etapa 2 — Comprovativo</h2>
                <p style={{ margin: 0, color: "#64748b" }}>Siga os dados abaixo para realizar o pagamento e, no final, anexe o comprovativo.</p>
              </div>

              <section className="checkout-payment-instructions" aria-labelledby="payment-how-title" style={{ padding: "20px", border: "1px solid #e2e8f0", borderRadius: "16px", background: "#f8fafc", marginBottom: "20px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
                  <span style={{ display: "grid", placeItems: "center", width: "40px", height: "40px", borderRadius: "12px", background: "#e0e7ff", color: "#3730a3", fontSize: "20px" }}>₳</span>
                  <div>
                    <h3 id="payment-how-title" style={{ margin: 0, fontSize: "17px" }}>Como pagar?</h3>
                    <p style={{ margin: "3px 0 0", color: "#64748b", fontSize: "13px" }}>Pagamento por referência</p>
                  </div>
                </div>

                <div style={{ padding: "14px", borderRadius: "12px", background: "#fff", border: "1px solid #e2e8f0", marginBottom: "18px" }}>
                  <h4 style={{ margin: "0 0 14px", fontSize: "15px" }}>1. Multicaixa Express</h4>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))", gap: "10px" }}>
                    <div style={{ padding: "12px", borderRadius: "10px", background: "#f1f5f9" }}>
                      <span style={{ display: "block", color: "#64748b", fontSize: "11px", fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", marginBottom: "5px" }}>Entidade</span>
                      <strong style={{ display: "block", fontSize: "22px", letterSpacing: ".04em", color: "#0f172a" }}>00525</strong>
                    </div>
                    <div style={{ padding: "12px", borderRadius: "10px", background: "#eef2ff", border: "1px solid #c7d2fe" }}>
                      <span style={{ display: "block", color: "#4338ca", fontSize: "11px", fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", marginBottom: "5px" }}>Referência</span>
                      <strong style={{ display: "block", fontSize: "22px", letterSpacing: ".04em", color: "#312e81", overflowWrap: "anywhere" }}>963639653</strong>
                    </div>
                    <div style={{ padding: "12px", borderRadius: "10px", background: "#ecfdf5", border: "1px solid #a7f3d0" }}>
                      <span style={{ display: "block", color: "#047857", fontSize: "11px", fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", marginBottom: "5px" }}>Valor a pagar</span>
                      <strong style={{ display: "block", fontSize: "20px", color: "#065f46" }}>{String(checkoutProduct.price).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ".")} {checkoutProduct.currency}</strong>
                    </div>
                  </div>
                </div>

                <h4 style={{ margin: "0 0 12px", fontSize: "14px" }}>Passo a passo</h4>
                <ol style={{ margin: 0, paddingLeft: "22px", display: "grid", gap: "10px", color: "#334155", lineHeight: 1.5 }}>
                  <li>Abra o Multicaixa Express ou a aplicação do seu banco e entre com o seu PIN.</li>
                  <li>Toque em <strong>Pagamentos</strong>.</li>
                  <li>Escolha <strong>Pagamentos por Referência</strong>.</li>
                  <li>Introduza a <strong>Entidade</strong>, a <strong>Referência</strong> e confirme o <strong>Valor a pagar</strong> indicado acima.</li>
                  <li>Guarde o comprovativo para anexar no campo abaixo.</li>
                </ol>
              </section>

              <section aria-labelledby="upload-title" style={{ padding: "20px", border: "1px solid #dbeafe", borderRadius: "16px", background: "#eff6ff", marginBottom: "18px" }}>
                <h3 id="upload-title" style={{ margin: "0 0 6px", fontSize: "16px", color: "#1e3a8a" }}>2. Envie o comprovativo</h3>
                <p style={{ margin: "0 0 14px", color: "#475569", fontSize: "14px", lineHeight: 1.5 }}>Depois de efetuar o pagamento, selecione o comprovativo para concluir esta etapa.</p>
                <label className="checkout-upload" htmlFor="receipt" style={{ background: "#fff", border: "2px dashed #93c5fd", borderRadius: "12px", padding: "22px 14px", cursor: "pointer" }}>
                  <Upload size={28} />
                  <strong>{file ? file.name : "Selecionar comprovativo"}</strong>
                  <span>Imagem JPG ou PNG, ou PDF · Até 5 MB</span>
                </label>
                <input id="receipt" className="checkout-file" type="file" accept="image/jpeg,image/png,application/pdf" onChange={(event) => {
                  const next = event.target.files?.[0] ?? null;
                  setFile(next);
                  setError(next ? validateReceipt(next) : null);
                }} />
              </section>
              {error && <p className="checkout-error" role="alert">{error}</p>}
              <button className="checkout-button" type="submit" style={{ marginTop: "18px" }}>CONCLUIR</button>
              <p className="checkout-private"><LockKeyhole size={14} /> Dados e comprovativo não são enviados nem guardados.</p>
            </form>
          )}
        </section>
        <footer className="checkout-footer">Subway Surf</footer>
      </div>
    </main>
  );
}