import json, sys
W = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty"]
def w(n): return W[n] if n < len(W) else str(n)
likes, comments, shares = map(int, sys.argv[1:4])
M = 8 + likes
if likes == 0: l2, l3 = "But this time, no new likes.", "Still eight of us. That's okay!"
elif likes == 1: l2, l3 = "But you helped the puppies again. One more like.", f"One more puppy! That's {w(M)}!"
else: l2, l3 = f"But you helped the puppies again. {w(likes).capitalize()} more likes.", f"{w(likes).capitalize()} more puppies! That's {w(M)}!"
if comments == 0 and shares == 0: l4 = "Still no comments. No mech. Still no shares. No jet."
elif comments > 0 and shares == 0: l4 = "And a comment! The puppy mech is here! Still no shares. No jet."
elif comments == 0: l4 = "Still no comments. No mech. But a share! The fighter jet is here!"
else: l4 = "A comment and a share! The mech AND the fighter jet are here!"
lines = [
 ("narr", "Part five. The bears brought their biggest weapon yet. Grandma Bear!", 0.3),
 ("general", "Grandma, show them who's boss!", 0.35),
 ("narr", l2, 0.25), ("puppy", l3, 0.35), ("narr", l4, 0.35),
 ("narr", "Grandma Bear marched right up to the tiniest puppy,", 0.15),
 ("narr", "and opened her basket. Fresh honey cookies!", 0.3),
 ("general", "Grandma! No! You're supposed to fight!", 0.3),
 ("puppy", "Thank you, Grandma!", 0.35),
 ("narr", "Then it started to snow, and Grandma threw the cosiest Christmas picnic ever.", 0.3),
 ("narr", f"{w(M).capitalize()} puppies, one cub, and a grandma. Bears, zero. Again.", 0.35),
 ("general", "Not you too, Grandma!", 0.3),
 ("general", "Fine. Next time, I'm calling the Polar Bears.", 0.3),
 ("puppy", "Like for more puppies! Comment for my mech! Share for my jet!", 0.25),
 ("puppy", "See you in part six!", 0.3),
]
json.dump({"lead": 0.4, "tail": 1.6, "lines": [{"who": a, "text": b, "gap": g} for a, b, g in lines]}, open("k_bears5.json", "w"), indent=1)
json.dump({"likes": likes, "comments": comments, "shares": shares, "puppies": M}, open("bears5_numbers.json", "w"))
print(M, l2, l3, l4)
