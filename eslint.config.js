import ts from "typescript-eslint";
export default ts.config(
  { ignores: ["src/vendor/**"] },
  ...ts.configs.recommended,
);
