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
              <div className="checkout-payment-intro">
                <h2 id="receipt-title">Etapa 2 — Comprovativo</h2>
                <p>Siga os dados abaixo para realizar o pagamento e, no final, anexe o comprovativo.</p>
              </div>

              <section className="checkout-payment-instructions" aria-labelledby="payment-how-title">
                <div className="checkout-payment-heading">
                  <div>
                    <h3 id="payment-how-title">Como pagar?</h3>
                    <p>Pagamento por referência</p>
                  </div>
                </div>
                <div className="checkout-payment-method">
                  <h4>1. Multicaixa Express</h4>
                  <div className="checkout-payment-values">
                    <div className="checkout-payment-value">
                      <span>Entidade</span>
                      <strong>00525</strong>
                    </div>
                    <div className="checkout-payment-value checkout-payment-reference">
                      <span>Referência</span>
                      <strong>963639653</strong>
                    </div>
                    <div className="checkout-payment-value checkout-payment-amount">
                      <span>Valor a pagar</span>
                      <strong>{String(checkoutProduct.price).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} {checkoutProduct.currency}</strong>
                    </div>
                  </div>
                </div>
                <h4 className="checkout-payment-steps-title">Passo a passo</h4>
                <ol className="checkout-payment-steps">
                  <li>Abra o Multicaixa Express ou a aplicação do seu banco e entre com o seu PIN.</li>
                  <li>Toque em <strong>Pagamentos</strong>.</li>
                  <li>Escolha <strong>Pagamentos por Referência</strong>.</li>
                  <li>Introduza a <strong>Entidade</strong>, a <strong>Referência</strong> e confirme o <strong>Valor a pagar</strong> indicado acima.</li>
                  <li>Guarde o comprovativo para anexar no campo abaixo.</li>
                </ol>
              </section>

              <section className="checkout-upload-panel" aria-labelledby="upload-title">
                <h3 id="upload-title">2. Envie o comprovativo</h3>
                <p>Depois de efetuar o pagamento, selecione o comprovativo para concluir esta etapa.</p>
                <label className="checkout-upload" htmlFor="receipt">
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