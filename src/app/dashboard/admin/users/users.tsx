"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  Badge,
  ConfirmButton,
  Empty,
  LoadError,
  Loading,
  Pager,
  PageTitle,
  RoleOnly,
  Table,
} from "@/components/dashboard/ui";
import { api } from "@/lib/api";
import { cell, field, look } from "@/lib/look";
import { date } from "@/lib/orders";
import type { User } from "@/lib/types";

type Account = User & { isBlocked: boolean; createdAt: string };

const roles: [User["role"], string][] = [
  ["CUSTOMER", "Customer"],
  ["FARMER", "Farmer"],
  ["ADMIN", "Admin"],
];

function Content({ me }: { me: User }) {
  const [filter, setFilter] = useState({ search: "", role: "" });
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const query = new URLSearchParams({ page: String(page), limit: "10" });
  if (filter.search) query.set("search", filter.search);
  if (filter.role) query.set("role", filter.role);

  const list = useQuery({
    queryKey: ["users", query.toString()],
    queryFn: () =>
      api<{ users: Account[]; totalPages: number }>(`/users?${query}`),
  });
  const update = useMutation({
    mutationFn: ({
      id,
      ...body
    }: {
      id: string;
      role?: string;
      isBlocked?: boolean;
    }) => api(`/users/${id}`, body, "PATCH"),
    onSuccess: () => void toast.success("Account updated"),
    onError: (error) => toast.error(error.message),
    onSettled: () =>
      Promise.all(
        ["users", "stats"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      ),
  });
  const totalPages = list.data?.totalPages ?? 0;

  if (list.data && page > Math.max(totalPages, 1))
    setPage(Math.max(totalPages, 1));

  return (
    <>
      <PageTitle title="Users">
        Change roles, or block and unblock accounts.
      </PageTitle>
      <form
        className="flex flex-wrap gap-2.5"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          setFilter({
            search: String(form.get("search")).trim(),
            role: String(form.get("role")),
          });
          setPage(1);
        }}
      >
        <input
          name="search"
          type="search"
          maxLength={80}
          aria-label="Search users"
          placeholder="Search by name or email"
          className={`${field} flex-[1_1_260px]`}
        />
        <select name="role" aria-label="Filter by role" className={field}>
          <option value="">All roles</option>
          {roles.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button type="submit" className={look.primary}>
          Search
        </button>
      </form>
      {list.error ? (
        <LoadError error={list.error} />
      ) : !list.data ? (
        <Loading />
      ) : list.data.users.length === 0 ? (
        <Empty>No accounts match.</Empty>
      ) : (
        <Table
          heads={["User", "Role", "Status", "Joined", "Actions"]}
          className="min-w-180 text-sm"
        >
          {list.data.users.map((user) => {
            const self = user.id === me.id;
            return (
              <tr key={user.id}>
                <td className={cell}>
                  <strong className="block">{user.name}</strong>
                  <span className="text-xs text-muted-foreground">
                    {user.email}
                  </span>
                </td>
                <td className={cell}>
                  <select
                    aria-label={`Role of ${user.name}`}
                    className={field}
                    disabled={self || update.isPending}
                    value={user.role}
                    onChange={(event) => {
                      const role = event.target.value;
                      if (
                        window.confirm(
                          `Make ${user.name} a ${role.toLowerCase()}?`,
                        )
                      )
                        update.mutate({ id: user.id, role });
                    }}
                  >
                    {roles.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className={cell}>
                  {user.isBlocked ? (
                    <Badge className="bg-blush text-red-ink">Blocked</Badge>
                  ) : (
                    <Badge className="bg-mint text-green-ink">Active</Badge>
                  )}
                </td>
                <td className={`${cell} whitespace-nowrap`}>
                  {date(user.createdAt)}
                </td>
                <td className={cell}>
                  <div className="flex justify-end">
                    {self ? (
                      <span className="flex min-h-11 items-center text-xs text-muted-foreground">
                        This is you
                      </span>
                    ) : user.isBlocked ? (
                      <button
                        type="button"
                        className={look.rowOutline}
                        disabled={update.isPending}
                        onClick={() =>
                          update.mutate({ id: user.id, isBlocked: false })
                        }
                      >
                        Unblock
                      </button>
                    ) : (
                      <ConfirmButton
                        label="Block"
                        ariaLabel={`Block ${user.name}`}
                        title={`Block ${user.name}?`}
                        text="They will not be able to log in until you unblock them."
                        confirm="Block"
                        onConfirm={() =>
                          update.mutate({ id: user.id, isBlocked: true })
                        }
                        disabled={update.isPending}
                      />
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </Table>
      )}
      <Pager page={page} totalPages={totalPages} onChange={setPage} />
    </>
  );
}

export function Users() {
  return <RoleOnly account="ADMIN">{(me) => <Content me={me} />}</RoleOnly>;
}
