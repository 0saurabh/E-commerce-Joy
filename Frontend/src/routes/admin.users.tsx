import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trash2, ShieldCheck, ShieldOff } from "lucide-react";
import toast from "react-hot-toast";
import { UserService } from "@/utils/services";
import { useAuth } from "@/context/AuthContext";
import type { User } from "@/utils/types";
import { formatDate } from "@/utils/format";

export const Route = createFileRoute("/admin/users")({
  component: AdminUsers,
});

function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const { user: me } = useAuth();

  const load = () => UserService.list().then(setUsers);
  useEffect(() => { load(); }, []);

  const changeRole = async (u: User, role: User["role"]) => {
    setBusy(u._id);
    try {
      await UserService.updateRole(u._id, role);
      setUsers((prev) => prev.map((x) => x._id === u._id ? { ...x, role } : x));
      toast.success(role === "admin"
        ? `${u.name} is now an admin — dashboard unlocked on next login.`
        : `${u.name} demoted to user.`);
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(null); }
  };

  const removeUser = async (u: User) => {
    if (u._id === me?._id) { toast.error("You can't delete your own account."); return; }
    if (!confirm(`Delete ${u.name}? This cannot be undone.`)) return;
    setBusy(u._id);
    try {
      await UserService.remove(u._id);
      setUsers((prev) => prev.filter((x) => x._id !== u._id));
      toast.success("User deleted");
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(null); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Users</h1>
        <p className="text-sm text-muted-foreground">{users.length} total · promote to admin to grant dashboard access.</p>
      </div>
      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-secondary text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr><th className="px-4 py-3">User</th><th>Email</th><th>Role</th><th>Joined</th><th className="text-right pr-4">Actions</th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-t border-border">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-playful font-bold">{u.name[0]}</div>
                      <div className="font-bold">{u.name}{u._id === me?._id && <span className="ml-2 text-xs font-normal text-muted-foreground">(you)</span>}</div>
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${u.role === "admin" ? "bg-blush text-blush-foreground" : "bg-secondary"}`}>{u.role}</span>
                  </td>
                  <td>{formatDate(u.createdAt)}</td>
                  <td className="pr-4">
                    <div className="flex items-center justify-end gap-1">
                      {u.role === "admin" ? (
                        <button disabled={busy === u._id || u._id === me?._id} onClick={() => changeRole(u, "user")}
                          title="Demote to user"
                          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold hover:bg-secondary disabled:opacity-50">
                          <ShieldOff className="h-3.5 w-3.5" /> Demote
                        </button>
                      ) : (
                        <button disabled={busy === u._id} onClick={() => changeRole(u, "admin")}
                          title="Promote to admin"
                          className="inline-flex items-center gap-1 rounded-full bg-mint px-3 py-1.5 text-xs font-bold text-mint-foreground hover:scale-105 transition disabled:opacity-50">
                          <ShieldCheck className="h-3.5 w-3.5" /> Make admin
                        </button>
                      )}
                      <button disabled={busy === u._id || u._id === me?._id} onClick={() => removeUser(u)}
                        aria-label="Delete user"
                        className="grid h-9 w-9 place-items-center rounded-full text-destructive hover:bg-destructive/10 disabled:opacity-30">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
