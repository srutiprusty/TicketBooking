import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../../redux/authSlice";
import { Link, useNavigate } from "react-router-dom";
import AuthShell from "../../components/common/AuthShell";

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear the error for a field as soon as the user edits it
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "Enter a valid email";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    try {
      const response = await dispatch(loginUser(formData)).unwrap();

      if (response.user.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/home", { replace: true });
      }
    } catch (err) {
      console.error("Login failed:", err);
    }
  };

  const fieldClass = (field) =>
    `w-full rounded-md border bg-parchment p-3 text-cocoa placeholder:text-sepia/70 outline-none transition-colors focus:border-stamp focus:ring-2 focus:ring-stamp/20 ${
      errors[field] ? "border-stamp" : "border-kraft-dark/60"
    }`;

  const labelClass =
    "mb-1.5 block font-display text-sm tracking-wider text-charcoal uppercase";

  return (
    <AuthShell
      badge="Returning pass holder"
      title="Welcome Back"
      subtitle="Log in to pick up where you left off."
      footer={
        <>
          New here?{" "}
          <Link
            to="/register"
            className="font-semibold text-stamp underline-offset-4 hover:text-stamp-dark hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-4">
          <label htmlFor="email" className={labelClass}>
            Email
          </label>

          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            className={fieldClass("email")}
          />

          {errors.email && (
            <p className="mt-1 text-sm font-medium text-stamp">
              {errors.email}
            </p>
          )}
        </div>

        <div className="mb-6">
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <div
            className={`flex items-center rounded-md border bg-parchment transition-colors focus-within:border-stamp focus-within:ring-2 focus-within:ring-stamp/20 ${
              errors.password ? "border-stamp" : "border-kraft-dark/60"
            }`}
          >
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="w-full min-w-0 rounded-md bg-transparent p-3 text-cocoa placeholder:text-sepia/70 outline-none"
            />

            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
              className="px-3 text-sm font-semibold text-stamp transition-colors hover:text-stamp-dark"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-sm font-medium text-stamp">
              {errors.password}
            </p>
          )}
          {error && (
            <p role="alert" className="mt-3 text-sm font-medium text-stamp">
              {error}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-charcoal p-3 font-display text-lg tracking-wider text-parchment uppercase transition-colors hover:bg-stamp disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </AuthShell>
  );
}

export default Login;
