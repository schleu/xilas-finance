import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  loginSchema,
  resetPasswordSchema,
  type LoginInput,
  type ResetPasswordInput,
} from "@/features/auth/schemas/authSchemas";
import { loginDemoWithInvite, registerWithInvite } from "@/features/invites/api/invitesApi";
import { getFriendlyErrorMessage } from "@/features/invites/schemas/inviteSchemas";

type Mode = "login" | "reset" | "invite";

export function LoginPage() {
  const { session, isLoading, needsPasswordSetup, signIn, requestPasswordReset } = useAuth();
  const location = useLocation();
  const [mode, setMode] = useState<Mode>("login");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showInvitePassword, setShowInvitePassword] = useState(false);
  const [showRegisterFields, setShowRegisterFields] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitePassword, setInvitePassword] = useState("");
  const [isSubmittingInvite, setIsSubmittingInvite] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  const loginForm = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const resetForm = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: "" },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <p role="status" className="text-sm text-muted-foreground">
          Carregando sessão...
        </p>
      </div>
    );
  }

  if (session) {
    const fromPathname =
      (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || "/";
    const target = needsPasswordSetup ? "/definir-senha" : fromPathname;
    return <Navigate to={target} replace />;
  }

  const handleLogin = loginForm.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await signIn(values.email, values.password);
    } catch (error) {
      setFormError(getFriendlyErrorMessage(error, "Não foi possível entrar."));
    }
  });

  const handleReset = resetForm.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await requestPasswordReset(values.email);
      setResetSent(true);
    } catch (error) {
      setFormError(
        getFriendlyErrorMessage(error, "Não foi possível enviar o link de redefinição."),
      );
    }
  });

  const handleInviteDemoLogin = async () => {
    setFormError(null);
    setIsSubmittingInvite(true);
    try {
      await loginDemoWithInvite(inviteCode);
    } catch (error) {
      setFormError(
        getFriendlyErrorMessage(error, "Não foi possível validar o código de convite."),
      );
    } finally {
      setIsSubmittingInvite(false);
    }
  };

  const handleInviteRegister = async () => {
    setFormError(null);
    if (!showRegisterFields) {
      setShowRegisterFields(true);
      return;
    }
    setIsSubmittingInvite(true);
    try {
      await registerWithInvite({
        code: inviteCode,
        display_name: inviteName,
        email: inviteEmail,
        password: invitePassword,
      });
    } catch (error) {
      setFormError(
        getFriendlyErrorMessage(error, "Não foi possível criar a conta com este convite."),
      );
    } finally {
      setIsSubmittingInvite(false);
    }
  };

  const handleInviteFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (showRegisterFields) {
      void handleInviteRegister();
    } else {
      void handleInviteDemoLogin();
    }
  };

  const switchMode = (nextMode: Mode) => {
    setFormError(null);
    setResetSent(false);
    setShowRegisterFields(false);
    setMode(nextMode);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        {mode === "login" ? (
          <>
            <CardHeader>
              <CardTitle>
                <h1 className="text-xl font-semibold">Entrar no Xilas Finance</h1>
              </CardTitle>
              <CardDescription>
                Acesso restrito a pessoas convidadas por e-mail.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4" noValidate>
                <div className="space-y-1.5">
                  <Label htmlFor="login-email">E-mail</Label>
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    aria-invalid={Boolean(loginForm.formState.errors.email)}
                    {...loginForm.register("email")}
                  />
                  {loginForm.formState.errors.email && (
                    <p className="text-sm text-destructive">
                      {loginForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="login-password">Senha</Label>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showLoginPassword ? "text" : "password"}
                      autoComplete="current-password"
                      className="pr-10"
                      aria-invalid={Boolean(loginForm.formState.errors.password)}
                      {...loginForm.register("password")}
                    />
                    <button
                      type="button"
                      aria-label={showLoginPassword ? "Ocultar senha" : "Mostrar senha"}
                      aria-pressed={showLoginPassword}
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-r-md"
                    >
                      {showLoginPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {loginForm.formState.errors.password && (
                    <p className="text-sm text-destructive">
                      {loginForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                {formError && (
                  <p role="alert" className="text-sm text-destructive">
                    {formError}
                  </p>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={loginForm.formState.isSubmitting}
                >
                  {loginForm.formState.isSubmitting ? "Entrando..." : "Entrar"}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="flex flex-row items-center justify-between gap-2">
              <Button type="button" variant="link" className="px-1" onClick={() => switchMode("invite")}>
                Convite
              </Button>
              <Button type="button" variant="link" className="px-1" onClick={() => switchMode("reset")}>
                Esqueci minha senha
              </Button>
            </CardFooter>
          </>
        ) : mode === "invite" ? (
          <>
            <CardHeader>
              <CardTitle>
                <h1 className="text-xl font-semibold">Acesso por convite</h1>
              </CardTitle>
              <CardDescription>
                Informe seu código de convite para entrar como demonstração (&ldquo;Seu Zé&rdquo;)
                ou criar sua própria conta.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleInviteFormSubmit} className="space-y-4" noValidate>
                <div className="space-y-1.5">
                  <Label htmlFor="invite-code">Código de convite</Label>
                  <Input
                    id="invite-code"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                    placeholder="Ex.: XILAS-ABCD-1234"
                  />
                </div>

                {showRegisterFields && (
                  <>
                    <div className="space-y-1.5">
                      <Label htmlFor="invite-name">Seu nome</Label>
                      <Input
                        id="invite-name"
                        value={inviteName}
                        onChange={(e) => setInviteName(e.target.value)}
                        placeholder="Ex.: Maria Silva"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="invite-email">E-mail</Label>
                      <Input
                        id="invite-email"
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="voce@exemplo.com"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="invite-password">Senha (mínimo 8 caracteres)</Label>
                      <div className="relative">
                        <Input
                          id="invite-password"
                          type={showInvitePassword ? "text" : "password"}
                          className="pr-10"
                          value={invitePassword}
                          onChange={(e) => setInvitePassword(e.target.value)}
                        />
                        <button
                          type="button"
                          aria-label={showInvitePassword ? "Ocultar senha" : "Mostrar senha"}
                          aria-pressed={showInvitePassword}
                          onClick={() => setShowInvitePassword((prev) => !prev)}
                          className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-r-md"
                        >
                          {showInvitePassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {formError && (
                  <p role="alert" className="text-sm text-destructive">
                    {formError}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant={showRegisterFields ? "outline" : "default"}
                    disabled={isSubmittingInvite}
                    onClick={() => void handleInviteDemoLogin()}
                  >
                    {isSubmittingInvite && !showRegisterFields ? "Entrando..." : "Entrar"}
                  </Button>
                  <Button
                    type="button"
                    variant={showRegisterFields ? "default" : "outline"}
                    disabled={isSubmittingInvite}
                    onClick={() => void handleInviteRegister()}
                  >
                    {isSubmittingInvite && showRegisterFields ? "Criando..." : "Criar conta"}
                  </Button>
                </div>
              </form>
            </CardContent>
            <CardFooter className="justify-center">
              <Button type="button" variant="link" onClick={() => switchMode("login")}>
                Voltar para o login
              </Button>
            </CardFooter>
          </>
        ) : (
          <>
            <CardHeader>
              <CardTitle>
                <h1 className="text-xl font-semibold">Redefinir senha</h1>
              </CardTitle>
              <CardDescription>
                Informe seu e-mail cadastrado para receber o link de redefinição.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleReset} className="space-y-4" noValidate>
                <div className="space-y-1.5">
                  <Label htmlFor="reset-email">E-mail</Label>
                  <Input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    aria-invalid={Boolean(resetForm.formState.errors.email)}
                    {...resetForm.register("email")}
                  />
                  {resetForm.formState.errors.email && (
                    <p className="text-sm text-destructive">
                      {resetForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                {formError && (
                  <p role="alert" className="text-sm text-destructive">
                    {formError}
                  </p>
                )}

                {resetSent && (
                  <p role="status" className="text-sm text-muted-foreground">
                    Se este e-mail estiver cadastrado, você receberá um link para redefinir sua
                    senha.
                  </p>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={resetForm.formState.isSubmitting}
                >
                  {resetForm.formState.isSubmitting ? "Enviando..." : "Enviar link"}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="justify-center">
              <Button type="button" variant="link" onClick={() => switchMode("login")}>
                Voltar para o login
              </Button>
            </CardFooter>
          </>
        )}
      </Card>
    </div>
  );
}
