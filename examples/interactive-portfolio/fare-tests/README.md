# When two different orders cost exactly the same

[По-русски](RU.md) · [Try the calculator](https://coreweb.studio/showroom/flight/en.html#choose) · [Download the test cases](expected.csv?raw=true)

A family wants four seats on a balloon ride. They change their minds and ask for a private basket with a video of the flight. Both orders cost **₽32,800**. A test that checks only the total would pass even if the second order still said “Shared basket”.

Here’s a short test you can run on a phone. The fares are fictional. The demo writes a draft on your device. It doesn’t send it anywhere.

## Start with the same four passengers

On “Over the lake”, keep “For me” selected. Set two adults and two children. Tap **Draft a message** after each change. Close the draft to carry on.

| Total | What to check in the draft |
| ---: | --- |
| ₽32,800 | Choose Shared. Look for two adults and two children in a shared basket, no video |
| ₽28,600 | Choose Private. Same family in a private basket, no video |
| ₽32,800 | Add flight video. Look for a private basket and a request for video |

Two adults at ₽9,800 and two children at ₽6,600 add up to ₽32,800. The private ride costs ₽28,600. Filming costs exactly as much as the difference, ₽4,200. A hint about saving money would now be misleading.

## Make the option disappear

1. **Add a third child.** The private basket holds four. Its price changes to “On request”. The draft should ask how many baskets the family needs. Look for an old price or a stray request for filming.
2. **Choose Shared.** Five seats cost ₽39,400. Add one more child for ₽46,000. Add another and the calculator has no fixed quote for seven seats.
3. **Return to two children and choose Private.** The video option comes back selected. Check both the box and the draft. This demo remembers the preference. Decide with your team whether restoring a paid option is appropriate in your own checkout.
4. **Select “I have a voucher”.** The display now shows ₽28,600 before the voucher. The draft asks about any extra cost. Switch back to “For me” to see the video and the full ₽32,800 again.

**Uncheck “Flight video”.** Compare two adults and one child with three adults. Same headcount, opposite advice. For three adults the private basket costs ₽800 less. For the family, seats cost ₽2,400 less. Recommending by headcount alone would get one of them wrong.

## Check the test itself

[30 direct comparisons](base.csv) · [Full matrix](expected.csv) · [Field guide](fields.md)

We ran **1,242 configurations in each of two languages** against a local build of this demo. All 2,484 checks matched the expected totals and comparison hints. Only 738 rows have a numeric total. Most of the work was checking when the calculator should stop quoting.

The spreadsheet contains expected values and a match flag. It can’t tell you if the right details made it into a message. For that, we separately checked the draft at 18 points in each language in Chromium, Firefox and WebKit at a viewport width of 390 CSS pixels.

If you adapt this test, give the two equal totals different order IDs and compare the selected items all the way through to the test inbox. This demo ends at the draft. We used no booking service or real customer data.

CoreWeb · Tested 26–27 December 2026 on the demonstration build `293a6a6`.
