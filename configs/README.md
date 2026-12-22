# Configuration Templates

| File | Description |
|---|---|
| [`minimal.conf`](minimal.conf) | Minimal working configuration with no proxy nodes. All traffic goes `DIRECT`. |
| [`proxy-groups.conf`](proxy-groups.conf) | Placeholder template for `[Proxy]`, `[Proxy Group]`, and `[Rule]` |
| [`modules-and-scripts.conf`](modules-and-scripts.conf) | Template for connecting modules and scripts. The entries are commented out until you set the paths. |

> [!NOTE]
> Node addresses come from the documentation ranges in RFC 5737 (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`), and every credential is `REPLACE_ME`. The nodes will not connect until you replace them with your own.

> [!CAUTION]
> Never commit real nodes, subscription URLs, or passwords to this repository.

Keep a copy of your working configuration before you test changes, so your active subscription is not disrupted.

## Learn more

- [Configuration file format](https://manual.chute.life/en/configuration) in the Chute Manual
- [Policy groups](https://manual.chute.life/en/policy/policy-group) in the Chute Manual
