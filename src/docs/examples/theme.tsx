import { ThemeBuilder } from "../../lib";

// #region ThemeBuilder
export function ThemeBuilderExample() {
  // loadFonts fetches the typefaces from Google Fonts so the preview can show them.
  return <ThemeBuilder loadFonts onChange={(c) => console.debug("theme", c)} />;
}
// #endregion
