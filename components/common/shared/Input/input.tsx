"use client";
import { forwardRef, InputHTMLAttributes } from "react";

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "onKeyDown"> {
  icon?: string;
  clearIcon?: boolean;
  onClear?: () => void;
  onChange?: (value: string) => void;
  onSearch?: () => void;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      icon,
      clearIcon,
      onClear,
      onChange,
      onSearch,
      className = "",
      ...props
    },
    ref
  ) => {
    return (
      <div className={`input-wrapper ${className}`} style={{ position: "relative" }}>
        {icon && (
          <span
            className="input-icon"
            onClick={onSearch}
            style={{
              position: "absolute",
              left: "10px",
              top: "50%",
              transform: "translateY(-50%)",
              cursor: onSearch ? "pointer" : "default",
            }}
          >
            🔍
          </span>
        )}
        <input
          ref={ref}
          {...props}
          onChange={(e) => onChange?.(e.target.value)}
          style={{
            width: "100%",
            padding: icon ? "10px 10px 10px 40px" : "10px",
            paddingRight: clearIcon ? "40px" : undefined,
            border: "1px solid #ccc",
            borderRadius: "4px",
          }}
        />
        {clearIcon && onClear && (
          <span
            className="clear-icon"
            onClick={onClear}
            style={{
              position: "absolute",
              right: "10px",
              top: "50%",
              transform: "translateY(-50%)",
              cursor: "pointer",
            }}
          >
            ✕
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;

