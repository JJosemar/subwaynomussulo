import { render, screen, fireEvent } from "@testing-library/react";
import { createElement, type ComponentType } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: object) => ({ options }),
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));

import { Route } from "@/routes/checkout-verificacao-subway";

describe("Privacidade do checkout de teste", () => {
  it("conclui a demonstração sem enviar dados ou comprovativos", () => {
    const request = vi.spyOn(globalThis, "fetch");
    const storage = vi.spyOn(Storage.prototype, "setItem");
    try {
      render(createElement(Route.options.component as ComponentType));
      fireEvent.change(screen.getByLabelText("Nome completo"), { target: { value: "Cliente de Teste" } });
      fireEvent.change(screen.getByLabelText("Email"), { target: { value: "teste@example.com" } });
      fireEvent.change(screen.getByLabelText("Número de telefone"), { target: { value: "+244900000000" } });
      fireEvent.change(screen.getByLabelText(/Selecionar comprovativo/), { target: { files: [new File(["exemplo"], "teste.pdf", { type: "application/pdf" })] } });
      fireEvent.submit(screen.getByRole("button", { name: "CONCLUIR", exact: true }).closest("form")!);
      expect(screen.getByRole("status").textContent).toContain("Etapa concluída!");
      expect(request).not.toHaveBeenCalled();
      expect(storage).not.toHaveBeenCalled();
    } finally {
      request.mockRestore();
      storage.mockRestore();
    }
  });
});