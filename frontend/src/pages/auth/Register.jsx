import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../../redux/authSlice";
import { Link, useNavigate } from "react-router-dom";
import AuthShell from "../../components/common/AuthShell";

function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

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
      await dispatch(registerUser(formData)).unwrap();
      navigate("/login");
    } catch (err) {
      console.error("Registration failed:", err);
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
      variant="kraft"
      badge="New pass holder"
      title="Create Account"
      subtitle="Sign up to book tickets and manage your bookings."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-stamp underline-offset-4 hover:text-stamp-dark hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-4">
          <label htmlFor="name" className={labelClass}>
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            className={fieldClass("name")}
            placeholder="Enter your name"
          />
          {errors.name && (
            <p className="mt-1 text-sm font-medium text-stamp">{errors.name}</p>
          )}
        </div>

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
            className={fieldClass("email")}
            placeholder="Enter your email"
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
          <input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            className={fieldClass("password")}
            placeholder="Enter your password"
          />
          {errors.password ? (
            <p className="mt-1 text-sm font-medium text-stamp">
              {errors.password}
            </p>
          ) : (
            <p className="mt-1 text-xs text-sepia">Min. 8 characters</p>
          )}
        </div>

        {error && (
          <p role="alert" className="mb-4 text-sm font-medium text-stamp">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-stamp p-3 font-display text-lg tracking-wider text-parchment uppercase transition-colors hover:bg-stamp-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Registering..." : "Register"}
        </button>
      </form>
    </AuthShell>
  );
}

export default Register;
