package main

import (
	"strings"
	"testing"
)

func TestNormalizeTerminalFontSecurity(t *testing.T) {
	cases := []struct {
		name string
		in   string
		want string
	}{
		{name: "empty defaults to auto", in: "", want: "auto"},
		{name: "whitespace defaults to auto", in: "   ", want: "auto"},
		{name: "known preset", in: "jetbrains-mono", want: "jetbrains-mono"},
		{name: "custom MesloLGS NF", in: "custom:MesloLGS NF", want: "custom:MesloLGS NF"},
		{name: "custom trimmed", in: "custom:  JetBrainsMono Nerd Font  ", want: "custom:JetBrainsMono Nerd Font"},
		{name: "empty custom kept during editing", in: "custom:", want: "custom:"},
		{name: "css injection rejected", in: `custom:Evil";background:url(https://example.com)`, want: "auto"},
		{name: "single quote rejected", in: "custom:Foo'Bar", want: "auto"},
		{name: "slash rejected", in: "custom:../etc/passwd", want: "auto"},
		{name: "preset injection rejected", in: "auto; color: red", want: "auto"},
		{name: "overlong custom font rejected", in: "custom:" + strings.Repeat("A", 65), want: "auto"},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if got := normalizeTerminalFont(tc.in); got != tc.want {
				t.Fatalf("normalizeTerminalFont(%q) = %q, want %q", tc.in, got, tc.want)
			}
			s := defaultSettings()
			s.TerminalFont = tc.in
			normalizeAppearanceSettings(&s)
			if s.TerminalFont != tc.want {
				t.Fatalf("normalizeAppearanceSettings TerminalFont(%q) = %q, want %q", tc.in, s.TerminalFont, tc.want)
			}
		})
	}
}
