import { useLocation } from "wouter";
import { LogOut } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { signOut } from "@/lib/auth";
import { useAuth } from "@/hooks/useAuth";

export default function SettingsPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  async function handleSignOut() {
    await signOut();
    setLocation("/login");
  }

  return (
    <AppShell title="Settings">
      <div className="max-w-lg space-y-4">
        <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-stone-700">Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs text-stone-400">Logged in as</p>
              <p className="text-sm font-medium text-stone-900 mt-0.5">{user?.email ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs text-stone-400">User ID</p>
              <p className="text-xs font-mono text-stone-500 mt-0.5">{user?.id ?? "—"}</p>
            </div>
            <Separator />
            <Button
              variant="destructive"
              onClick={handleSignOut}
              className="rounded-lg gap-2"
              data-testid="button-signout"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-stone-700">App Info</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-stone-400">Feedy Command — Internal Admin Portal</p>
            <p className="text-xs text-stone-400 mt-1">Version 1.0.0</p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
