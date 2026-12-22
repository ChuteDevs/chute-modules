# Rule Sets

Each line in these files is a rule without a policy, for use with `RULE-SET`. You pick the policy when you reference the list.

| File | Description | URL |
|---|---|:---:|
| [`ads.txt`](ads.txt) | Common ad domains | [Raw](https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/rules/ads.txt) |
| [`privacy.txt`](privacy.txt) | Common analytics, attribution, and crash-reporting domains | [Raw](https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/rules/privacy.txt) |

These are starter examples, not exhaustive blocklists. For broader coverage, use an actively maintained upstream project with a clear license, and follow its terms.

## Remote file

```ini
[Rule]
RULE-SET,https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/rules/ads.txt,REJECT
```

Without `update-interval`, Chute keeps the copy it downloaded first. Add the parameter, in seconds, to refresh it:

```ini
[Rule]
RULE-SET,https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/rules/ads.txt,REJECT,update-interval=86400
```

## Local file

```ini
[Rule Provider]
chute-ads = type=file, path=/path/to/chute-modules/rules/ads.txt, format=native

[Rule]
RULE-SET,chute-ads,REJECT
```

## Inline rules

```ini
[Ruleset ChuteAds]
DOMAIN-SUFFIX,doubleclick.net
DOMAIN-SUFFIX,googlesyndication.com

[Rule]
RULE-SET,ChuteAds,REJECT
```

## Writing your own list

Each line is `TYPE,VALUE`, optionally followed by a flag such as `no-resolve`.

> [!IMPORTANT]
> Do not use `FINAL`, logical rules (`AND`, `OR`, `NOT`), `SCRIPT`, or `DOMAIN-SET` in a file referenced by `RULE-SET`. Chute drops those lines or never matches them.

See [Rule Set](https://manual.chute.life/en/rule/ruleset) in the Chute Manual for every option.
