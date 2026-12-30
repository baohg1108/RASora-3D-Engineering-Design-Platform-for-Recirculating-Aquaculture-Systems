## Entity convention: `@Column` option order

`name → type → length / precision / scale → nullable → default → unique → select → comment`

- Always declare `type`.
- Omit options that match the default (`nullable: false`, `unique: false`, `select: true`).
- Use `camelCase` for properties and `snake_case` for database columns.
- Add `comment` only when the column name isn't self-explanatory.
- With soft delete, use a partial unique `@Index` instead of `unique: true`.

```entity.ts

@Column({
name: 'account_balance',
type: 'numeric',
precision: 12,
scale: 2,
default: 0,
select: false,
comment: 'Unit: VND',
})
accountBalance: string;
```
