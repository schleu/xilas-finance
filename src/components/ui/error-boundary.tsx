import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  message: string;
}

function getSafeDisplayMessage(error: Error): string {
  if (/VITE_FINANCE_SUPABASE_/i.test(error.message)) {
    return "As variáveis de ambiente do Supabase não estão configuradas. Crie um arquivo .env.local com base no .env.example e reinicie o servidor.";
  }
  return "Ocorreu um erro inesperado ao carregar a aplicação. Recarregue a página para tentar novamente.";
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = {
    hasError: false,
    message: "",
  };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      message: getSafeDisplayMessage(error),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error:", error.message, info.componentStack);
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
          <Card className="w-full max-w-md" role="alert">
            <CardHeader>
              <CardTitle>Não foi possível abrir o Xilas Finance</CardTitle>
              <CardDescription>{this.state.message}</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-end">
              <Button type="button" onClick={this.handleReload}>
                Recarregar página
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
