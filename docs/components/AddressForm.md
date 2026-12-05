# AddressForm

A postal address form that adapts to the country: county and Eircode for Ireland, region and postcode elsewhere.

**Use it for:** Checkout, billing and contact pages. Changing the country clears the county and the postcode, since they belong to the old country. All fields carry autocomplete tokens so browsers can fill them. Call validateAddress(address, strings) to get messages by field, then pass them as errors. Use idPrefix when two address forms share a page.

**Use something else:** Individual Field and Input when you need only a city or a postcode.

## Example

```tsx
import { useState } from "react";
import { AddressForm, Button, defaultStrings, emptyAddress, validateAddress } from "@psbailey/tidewater";
import type { Address } from "@psbailey/tidewater";

export function AddressFormExample() {
  const [address, setAddress] = useState<Address>(emptyAddress("IE"));
  const [errors, setErrors] = useState<Partial<Record<keyof Address, string>>>({});
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 520 }}>
      <AddressForm legend="Delivery address" value={address} onChange={(a) => { setAddress(a); setErrors({}); }} errors={errors} />
      <div><Button variant="primary" onClick={() => setErrors(validateAddress(address, defaultStrings))}>Check address</Button></div>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onChange` (required) | `(value: Address) => void` | – | Called with the whole new address. |
| `value` (required) | `Address` | – | The address (controlled). |
| `countries` | `readonly string[]` | – | Country codes to offer. |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |
| `errors` | `Partial<Record<keyof Address, string>>` | `{}` | Messages by field, from validateAddress. |
| `idPrefix` | `string` | `address` | Prefix for the field names. |
| `legend` | `string` | – | Name of the group, read by screen readers. |

## Keyboard and accessibility

- The fields sit in a fieldset with your legend as its name.
- The country menu is a Combobox with its own label, and every message is linked to its field.
