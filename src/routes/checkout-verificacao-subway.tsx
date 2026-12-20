import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { ShieldCheck, Upload, CheckCircle2, ArrowLeft, LockKeyhole } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { checkoutProduct, validateReceipt } from "@/lib/checkout";

export const Route = createFileRoute("/checkout-verificacao-subway")({
  head: () => ({ meta: [
    { title: "Checkout de teste — Verificação Subway Surf" },
    { name: "description", content: "Checkout demonstrativo Subway Surf com envio privado de comprovativos de teste." },
    { property: "og:title", content: "Verificação Subway Surf — Checkout de teste" },
    { property: "og:description", content: "Ambiente de teste. Sem cobrança ou levantamento real." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: Checkout,
});

function Checkout() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const upload = useMutation({
    mutationFn: async (receipt: File) => {
      const invalid = validateReceipt(receipt);
      if (invalid) throw new Error(invalid);
      const extension = receipt.type === "application/pdf" ? "pdf" : receipt.type === "image/png" ? "png" : "jpg";
      const { error: uploadError } = await supabase.storage.from("comprovativos-teste").upload(`testes/${crypto.randomUUID()}.${extension}`, receipt, { contentType: receipt.type, upsert: false });
      if (uploadError) throw new Error("Não foi possível enviar o comprovativo. Tente novamente.");
    },
  });
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) { setError("Selecione um comprovativo de teste para continuar."); return; }
    const invalid = validateReceipt(file);
    setError(invalid);
    if (!invalid) upload.mutate(file);
  }
  return (
    <main className="subway-checkout">
      <div className="checkout-test-banner">AMBIENTE DE TESTE · NENHUMA COBRANÇA REAL</div>
      <div className="checkout-wrap">
        <Link className="checkout-back" to="/"><ArrowLeft size={16} /> Voltar ao Subway</Link>
        <header className="checkout-heading">
          <span className="checkout-kicker">SUBWAY SURF</span>
          <h1>Falta só um passo!</h1>
          <p>Envie o seu comprovativo de teste para concluir a demonstração.</p>
        </header>
        <div className="checkout-steps" aria-label="Etapas do checkout"><span>1 · Produto</span><span className="active">2 · Comprovativo</span><span>3 · Conclusão</span></div>
        <section className="checkout-card" aria-labelledby="checkout-product">
          <div className="checkout-product-row">
            <img src="/images/NewYorkIcon.png" alt="Subway Surf" width={80} height={80} fetchPriority="high" />
            <div><span className="checkout-tag">PRODUTO DE TESTE</span><h2 id="checkout-product">{checkoutProduct.name}</h2><p>Verificação demonstrativa</p></div>
          </div>
          <div className="checkout-total"><span>Total de teste</span><strong>{String(checkoutProduct.price).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} {checkoutProduct.currency}</strong></div>
          <p className="checkout-disclaimer"><ShieldCheck size={20} /> Este valor é apenas demonstrativo. Não faça transferências reais; este checkout não libera saques nem verifica pagamentos.</p>
        </section>
        <section className="checkout-card" aria-labelledby="receipt-title">
          {upload.isSuccess ? <div className="checkout-success" role="status"><CheckCircle2 size={48} /><h2>Comprovativo de teste enviado!</h2><p>O ficheiro foi recebido para demonstração. Nenhum pagamento foi confirmado e nenhum saque foi liberado.</p><Link className="checkout-button" to="/">Voltar ao Subway</Link></div> : <form onSubmit={submit}>
            <h2 id="receipt-title">Enviar comprovativo</h2>
            <p className="checkout-helper">Use um ficheiro de exemplo, sem dados pessoais ou bancários reais.</p>
            <label className="checkout-upload" htmlFor="receipt"><Upload size={32} /><strong>{file ? file.name : "Escolher comprovativo de teste"}</strong><span>JPG, PNG ou PDF · Até 5 MB</span></label>
            <input id="receipt" className="checkout-file" type="file" accept="image/jpeg,image/png,application/pdf" disabled={upload.isPending} onChange={(event) => { const next = event.target.files?.[0] ?? null; setFile(next); setError(next ? validateReceipt(next) : null); upload.reset(); }} />
            {(error || upload.error) && <p className="checkout-error" role="alert">{error ?? upload.error?.message}</p>}
            <button className="checkout-button" type="submit" disabled={upload.isPending}>{upload.isPending ? "A enviar comprovativo…" : "ENVIAR COMPROVATIVO DE TESTE"}</button>
            <p className="checkout-private"><LockKeyhole size={14} /> O ficheiro não fica disponível publicamente.</p>
          </form>}
        </section>
        <footer className="checkout-footer">Demonstração Subway Surf · Sem processamento de pagamentos</footer>
      </div>
    </main>
  );
}