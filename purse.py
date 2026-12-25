"""One purse for every paid Sarvam call.

There is no limit on the total. Two quiet safeguards stop a mistake from getting expensive: one day may not cost more than DAY,
and one book not more than its own budget (see director.Sarvam). A call is refused before it is made if it could pass one of them.
"""
import json, os, threading, time
from contextlib import contextmanager
from pathlib import Path

LEDGER = Path(os.environ["KITAAB_DATA"]) / "spend.json" if os.environ.get("KITAAB_DATA") else Path(__file__).parent / "gossip_test/spend.json"  # shared with gossip_test.py, so the cap covers everything
CAP = float(os.environ.get("KITAAB_CAP", "inf"))  # credits in total, if you want such a limit. Listed prices leave out GST
DAY = float(os.environ.get("KITAAB_DAILY", 30.0))  # credits in one day
_lock, _held = threading.RLock(), [0.0]


class Broke(Exception):
    """The next call could pass a limit."""


def _log():
    return json.loads(LEDGER.read_text()) if LEDGER.exists() else []


def spent(day=None):
    return sum(x["credits"] for x in _log() if day is None or x.get("day") == day)


def today():
    return time.strftime("%Y-%m-%d")


def left():
    """What may still be spent now."""
    with _lock:
        return min(CAP - spent(), DAY - spent(today())) - _held[0]


@contextmanager
def pay(what, worst, keep=0.0):
    """Sets aside the most a call can cost, then writes down what it did cost.   with pay(...) as bill: bill(cost)

    keep: credits of today that must still be left afterwards, for the live talk.
    """
    start, cost = time.time(), [None]
    with _lock:
        if worst + keep > left():
            raise Broke(f"{spent(today()):.2f} credits used today, {spent():.2f} in total, and this call could pass a limit")
        _held[0] += worst
    try:
        yield lambda c: cost.__setitem__(0, c)
    except Exception as e:
        # Sarvam answered with an error: nothing was sold. Anything else (a timeout, say) may have been charged.
        cost[0] = cost[0] if cost[0] is not None else 0.0 if getattr(e, "status_code", None) else worst
        raise
    finally:
        with _lock:
            _held[0] -= worst
            c = worst if cost[0] is None else cost[0]
            if c:
                LEDGER.parent.mkdir(exist_ok=True)
                new = LEDGER.with_suffix(".new")
                new.write_text(json.dumps(_log() + [dict(what=what, credits=round(c, 4), secs=round(time.time() - start, 2), day=today())], indent=1))
                new.replace(LEDGER)
