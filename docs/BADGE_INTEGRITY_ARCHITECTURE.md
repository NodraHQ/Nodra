# Nodra Badge Issuance and Integrity

Version: 1.0
Status: In-app badges implemented.
Last Updated: December 2026

---

# Badge issuance today

- **Academy.** A quiz in the Crypto A to Z track triggers `academy-grant-module-badge` when the browser marks it complete. The function verifies a signed-in, non-anonymous account and an eligible module, then records the badge in `user_badges`. Quiz completion is reported by the browser. The three Your First Cryptos modules are outside this badge program.
- **VIP badges.** A VIP can create a badge and grant it from the account page or issue a claim code. These flows use `vip-create-badge`, `vip-grant-badge`, `vip-create-badge-claim-code` and `claim-badge-code`.
- **NDQuest.** Games can display featured profile badges. Show Down and Time Attack already compute scores in Edge Functions.
