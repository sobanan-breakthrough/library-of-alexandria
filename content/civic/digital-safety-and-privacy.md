> You cannot be perfectly secure. You can be a much more expensive target than the person next to you.

## Why this matters

Your email account is the master key to your money, identity and relationships. Most account compromise is not sophisticated — it is reused passwords, phishing, and no second factor. The fixes take an afternoon and remove the overwhelming majority of realistic risk.

## Core knowledge

**The order of operations, highest value first**
1. **A password manager**, with one long unique passphrase you memorise. This solves reuse, which is the single largest cause of compromise.
2. **Two-factor authentication (2FA)** on email, banking, and anything holding money or identity. App-based codes or a hardware key are substantially stronger than SMS, because phone numbers can be hijacked (SIM swap).
3. **Secure your email account hardest.** Password resets for everything else flow through it.
4. **Backups: 3-2-1.** Three copies, two media, one off-site. Ransomware and dead drives are both routine.
5. **Update everything.** Most real-world exploitation uses known, already-patched vulnerabilities.
6. **Full-disk encryption** on laptops and phones, plus a screen lock. Covers the most likely physical loss.

**Concepts worth understanding**
- **Phishing is the main delivery route.** Verify out of band: never through a link in the message.
- **Never read a 2FA code to anyone**, for any reason, ever. No legitimate organisation asks.
- **Free is paid for with data.** The business model of most consumer services is behavioural profiling for advertising.
- **Metadata is revealing** — who you contacted, when, from where — often more so than content.
- **Public Wi-Fi is mostly fine now** for encrypted (HTTPS) traffic. VPNs shift trust from your network provider to your VPN provider; they do not make you anonymous.
- **Data breaches are permanent.** Assume anything you have given a company may leak eventually, and plan accordingly.
- **Your right to your data.** In many jurisdictions you can request a copy of what an organisation holds, and require correction or deletion in defined circumstances.
- **Threat model first.** A journalist, an abuse survivor and an ordinary user need different measures. Decide who you are protecting against.

## Practices

1. **Install a password manager tonight** and migrate your five most important accounts. Then the rest, gradually.
2. **Turn on 2FA** for email, bank, and any store holding your card. Save the recovery codes offline, on paper.
3. **Check [Have I Been Pwned](https://haveibeenpwned.com/)** for your addresses, and change anything exposed.
4. **Set up automatic backup** for the things you would grieve — photos, documents, work.
5. **Audit app permissions** on your phone: location, microphone, camera, contacts. Revoke anything unnecessary; most apps requesting contacts do not need them.
6. **Reduce your exposure**: delete unused accounts, unsubscribe, and request deletion from data brokers where possible.
7. **Have a lost-phone plan** — find-my-device enabled, remote wipe available, and 2FA recovery codes stored somewhere other than the phone.

## Common traps

- Reusing one password with small variations.
- SMS 2FA on a financially significant account when app-based is offered.
- Storing recovery codes only in the same password manager or the same phone.
- Believing incognito mode provides privacy from anyone but other users of your device.
- Clicking links in messages about deliveries, tax refunds or account problems — the three most common lures.
- Giving remote access to your computer to anyone who contacted you first.

## Signals you have it

Every important account has a unique password and 2FA, your recovery codes are on paper somewhere safe, your photos are backed up in two places, and you can be phoned by a convincing "bank" and still hang up.

::: safety If you are being monitored or stalked
Where a partner, family member or ex may have access to your devices or accounts, standard advice can increase danger — changing a password can alert them. Get specialist help first: [Refuge tech safety](https://refugetechsafety.org/) or a domestic abuse service. UK: **0808 2000 247**.
:::

## Do it in this order


The order matters more than the tools. Each step removes more risk than everything below it.

| # | Action | Time | Risk removed |
| --- | --- | --- | --- |
| 1 | Password manager, one memorised passphrase | 30 min | Password reuse — the biggest single cause of compromise |
| 2 | Unique password on your email, then 2FA on it | 10 min | The master key to everything else |
| 3 | App-based 2FA on banking and anything holding money | 20 min | Account takeover |
| 4 | Recovery codes printed and stored offline | 5 min | Being locked out of your own life |
| 5 | Automatic backup of photos and documents | 30 min | Ransomware, theft, dead drives |
| 6 | A second backup copy, off-site | 30 min | Fire, flood, burglary |
| 7 | Automatic updates on every device | 10 min | Known, already-patched exploits |
| 8 | Full-disk encryption and a screen lock | 10 min | Physical loss — the likeliest incident of all |
| 9 | SIM-swap block or PIN with your mobile provider | 10 min | Interception of SMS codes |
| 10 | App permission audit: location, mic, camera, contacts | 20 min | Routine data harvesting |

::: numbers Why passwords, specifically
- **A 4-word random passphrase** is easy to remember and hard to attack. Complexity rules that force "P@ssw0rd1!" produce guessable patterns.
- **One breached password** plus reuse compromises every account sharing it — which is how most people are actually hacked.
- **SMS codes** can be intercepted by SIM swap; app codes and hardware keys cannot.
- **0** — the number of legitimate organisations that will ever ask you to read out a 2FA code.
:::

## Worked example


**Twenty minutes that would have prevented it.** A retail account is breached; the same password was used for email. Within an hour: password resets on two shopping accounts, a new payee added to a savings account, and the phone number ported to a new SIM.

The chain, and where each link would have broken:

- **Reused password** → a password manager makes every password unique. *Chain broken at step 1.*
- **Email had no 2FA** → app-based 2FA stops the resets. *Broken at step 2.*
- **SMS 2FA on the bank** → the ported SIM received the codes. App-based 2FA would not have moved. *Broken at step 3.*
- **No SIM PIN with the provider** → the port would have been refused. *Broken at step 9.*

Four independent chances to stop it, each costing ten to thirty minutes, once.

::: safety If you are being monitored by someone close to you
Standard advice can increase danger here: changing a password may alert them. Get specialist help first — Refuge's tech safety service, or a domestic abuse line (UK: 0808 2000 247). Use a device they do not have access to.
:::

## Work through the list


- [ ] Install a password manager and memorise one long passphrase
- [ ] Unique password and app-based 2FA on your email
- [ ] 2FA on banking and anything holding money
- [ ] Recovery codes written on paper and stored somewhere safe
- [ ] Check your addresses on a breach-checking service
- [ ] Automatic backup running, plus one off-site copy
- [ ] Ask your mobile provider for a SIM-swap block
- [ ] Audit app permissions and delete unused accounts
- [ ] Agree a family safe word for urgent money requests

## Go deeper

- [Surveillance Self-Defense (EFF)](https://ssd.eff.org/) — free, excellent, organised by threat model.
- [NCSC — individuals and families](https://www.ncsc.gov.uk/section/information-for/individuals-families) — the UK government's plain-language guidance.
- [Have I Been Pwned](https://haveibeenpwned.com/) — free breach checking.
