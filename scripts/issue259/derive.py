"""Derive supported journal entries only from printed facts, never from IDs or a key."""
import re

# Reject ambiguous group separators, decimals, signs and non-positive amounts.
_AMOUNT = r"([1-9][0-9]{0,2}(?:,[0-9]{3})+|[1-9][0-9]*)円"
_LIMIT = 2**53 - 1


def _entry(changes):
    sides = {"debit": [], "credit": []}
    for account, nature, delta in changes:
        if type(delta) is not int or not 0 < abs(delta) <= _LIMIT:
            raise ValueError("ambiguous or unsafe amount")
        debit = (nature in ("asset", "expense")) == (delta > 0)
        sides["debit" if debit else "credit"].append(
            {"account": account, "amount": abs(delta)})
    if sum(x["amount"] for x in sides["debit"]) != sum(x["amount"] for x in sides["credit"]):
        raise ValueError("unbalanced effect")
    return sides


def _amount(raw):
    return int(raw.replace(",", ""))


def derive(stem, materials=()):
    """Only autonomous for fully specified cases; extra materials require review."""
    if not isinstance(stem, str) or materials not in ([], ()):
        raise ValueError("unsupported facts")
    cash = re.fullmatch(
        rf"決算日に現金実査を行ったところ、帳簿残高{_AMOUNT}に対し実際有高は{_AMOUNT}だった。"
        r"調査の結果、原因は不明であり、差額を当期の(損失|利益)として処理する。仕訳しなさい。", stem)
    if cash:
        book, counted, disposition = cash.groups()
        delta = _amount(counted) - _amount(book)
        if delta == 0 or (delta < 0) != (disposition == "損失"):
            raise ValueError("cash amount contradicts disposition")
        adjustment = ("雑損", "expense", -delta) if delta < 0 else ("雑益", "income", delta)
        return _entry([("現金", "asset", delta), adjustment])
    payment = re.fullmatch(
        rf"(借入金){_AMOUNT}を返済し、当期分の未計上の利息{_AMOUNT}とともに"
        r"(普通預金|当座預金)から支払った。仕訳しなさい。", stem)
    if payment:
        liability, face, accrued, bank = payment.groups()
        principal, interest = _amount(face), _amount(accrued)
        return _entry([(liability, "liability", -principal),
                       ("支払利息", "expense", interest),
                       (bank, "asset", -(principal + interest))])
    returned = re.fullmatch(
        rf"三分法を採用している。掛け販売した商品のうち、破損品{_AMOUNT}が返品され、"
        r"(売掛金)から差し引いた。仕訳しなさい。", stem)
    if returned:
        price, receivable = returned.groups()
        reduction = -_amount(price)
        return _entry([("売上", "income", reduction), (receivable, "asset", reduction)])
    raise ValueError("unrecognized or incomplete question")
