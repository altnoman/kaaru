# Contributing to Kaaru

Thanks for helping. Kaaru grows from two things: requests for parts people need, and components people send in.

## Ask for a component

Search the catalog first at **https://kaaru.rakibulism.space**, by words, color or a screenshot. If it isn't there, open a [component request](https://github.com/rakibulism/kaaru/issues/new?template=component-request.yml). The "Request it" button on the site opens the same form with the part already filled in.

Something broken? Use [Something isn't working](https://github.com/rakibulism/kaaru/issues/new?template=bug-report.yml). Account or privacy questions go to kaaru@rakibulism.space, since issues are public.

## Send in a component

A submission is a pull request that adds a variant (a new look for an existing part) or a new part. If you have a Kaaru account with GitHub linked and a public profile, your pull requests show on it as submissions once they're open, and as merged once they're in.

### Before you start

- **New look for an existing part?** Go ahead.
- **A part Kaaru doesn't have yet?** Open a request first and say you'd like to build it, so the shared props can be agreed before you write the component.

### Steps

1. Fork the repo, then branch from `dev`. Pull requests go into `dev`, never `main`.
2. `pnpm install`, then `pnpm dev`. The catalog runs at http://localhost:3272.
3. Add `registry/<category>/<variant>/` with three files:
   - `component.tsx`: the component, taking its props from `../_contract`.
   - `example.tsx`: renders it with the category's `sample`.
   - `meta.json`: title, description, when to use and avoid, tags, dependencies, preview size, font.
4. Follow the [rules every variant follows](registry/README.md#rules-for-a-variant). The ones people miss most:
   - Use the category's props exactly. Don't add a prop only your variant understands; a new optional prop in `_contract.ts` is fine when the other variants keep working.
   - Every color, size and radius is a literal in the variant's own `stylex.create`.
   - No shadows or glows; floating pieces get a 1px line. Icons from Hugeicons only.
   - It works at every width from 375 to 1440, in its theme.
   - Sample data is made up. No real company, product, client or person names.
5. Name the variant after its look, in lowercase (`sidebar/linen`). A second variant of the same look gets a suffix that says what it is (`list/linen-activity`).
6. Check it:
   ```bash
   pnpm registry
   pnpm typecheck
   pnpm build
   ```
   Then open `/<category>/<variant>` in the catalog and look at it at 375, 768 and 1440.
7. Add one line under today's date in the **Library** section of `CHANGELOG.md`.
8. Open the pull request into `dev` and fill in the checklist.

## License

Kaaru is Apache-2.0. By sending a pull request you agree that your contribution is shared under the same license, and that it's yours to share: no code, drawings or data copied from someone else's product.
