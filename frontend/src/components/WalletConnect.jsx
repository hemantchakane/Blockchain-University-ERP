import { useState } from "react";

export default function WalletConnect({
  setUser,
  setRole
}) {
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);

  const login = async () => {
    try {
      setLoading(true);

      // clear old session first
      localStorage.clear();

      const res = await fetch(
        "http://localhost:5000/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json"
          },
          body: JSON.stringify({
            email: form.email.trim(),
            password: form.password.trim()
          })
        }
      );

      const data = await res.json();

      if (!data.success) {
        alert(data.error || "Login failed");
        return;
      }

      // save fresh session
      localStorage.setItem(
        "token",
        data.token
      );

      localStorage.setItem(
        "wallet",
        data.user.wallet_address
      );

      localStorage.setItem(
        "role",
        data.user.role
      );

      // slight delay ensures storage settled
      setTimeout(() => {
        setUser(
          data.user.wallet_address
        );

        setRole(
          data.user.role
        );
      }, 100);

    } catch (err) {
      console.error(err);
      alert("Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">

      <input
        type="email"
        placeholder="Email"
        className="w-full p-3 rounded-xl text-black"
        value={form.email}
        onChange={(e) =>
          setForm({
            ...form,
            email: e.target.value
          })
        }
      />

      <input
        type="password"
        placeholder="Password"
        className="w-full p-3 rounded-xl text-black"
        value={form.password}
        onChange={(e) =>
          setForm({
            ...form,
            password: e.target.value
          })
        }
      />

      <button
        onClick={login}
        disabled={loading}
        className="bg-blue-600 w-full py-3 rounded-xl text-white disabled:opacity-50"
      >
        {loading
          ? "Logging in..."
          : "Login"}
      </button>

    </div>
  );
}