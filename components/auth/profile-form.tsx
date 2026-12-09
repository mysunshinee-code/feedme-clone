"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export function ProfileForm({
  userId,
  email,
  displayName,
}: {
  userId: string;
  email: string;
  displayName: string;
}) {
  const [name, setName] = useState(displayName);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    const { data, error } = await createClient()
      .from("profiles")
      .update({ display_name: name })
      .eq("id", userId)
      .select("id");

    setIsLoading(false);
    if (error || !data?.length) {
      setIsError(true);
      setMessage(error?.message ?? "저장하지 못했습니다.");
      return;
    }
    setIsError(false);
    setMessage("저장했습니다.");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid gap-2">
        <Label htmlFor="email">이메일</Label>
        <Input id="email" type="email" value={email} readOnly disabled />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="display-name">표시 이름</Label>
        <Input
          id="display-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={50}
        />
      </div>
      {message && (
        <p
          role="status"
          className={isError ? "text-sm text-destructive" : "text-sm"}
        >
          {message}
        </p>
      )}
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "저장 중..." : "저장"}
      </Button>
    </form>
  );
}
