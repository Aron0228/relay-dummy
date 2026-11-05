# Relay test environments

Standalone browser fixtures for Relay. Configure each environment with its own start URL.

| Complexity | Start route           | App          | Documented bugs |
| ---------- | --------------------- | ------------ | --------------: |
| Small      | `/studio-enquiry`     | Fern Studio  |               3 |
| Small      | `/class-registration` | Common Table |               3 |
| Medium     | `/paper-shop`         | Margin Goods |               7 |
| Hard       | `/rail-booking`       | Alder Rail   |              22 |

## Run locally

Use Node.js 22.12+ and npm 10+. The recommended Node version is in `.nvmrc`.

```sh
nvm use
npm ci
npm run dev
```

Append a start route to the URL printed by Vite. Open that start URL afresh before each reproduction to reset the app. Alder Rail uses hash navigation for its internal screens, so opening `/rail-booking` with no fragment starts at the planner. Reservations, orders and payments are simulated in browser memory and need no backend or credentials.

`npm run check` runs linting, TypeScript checks and the production build. To check the production server and direct route entry locally, run `npm start` after the build and use port 3000. Railway uses `npm run build` and `npm start`; the server binds to `0.0.0.0` on Railway’s `PORT`. For other static hosts, configure a fallback to `index.html` so direct route entry works.

## Fern Studio · `/studio-enquiry`

Use **Maya Chen**, **maya@example.com**, and **Northline** unless the reproduction specifies another value. Use `We would like a new visual identity for our neighborhood bakery.` when a complete project brief is needed.

| #   | Reproduction                                                                      | Expected                                                     | Actual                                                                |
| --- | --------------------------------------------------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------- |
| 1   | Enter `We need a small brand refresh.` as the brief and select **Send enquiry**.  | The 30-character brief meets the stated minimum of 20.       | The form asks for more detail and rejects briefs under 50 characters. |
| 2   | Change the email to `maya+studio@example.com`, use the complete brief and submit. | The valid plus-address is accepted.                          | The form displays “Enter a valid email address.”                      |
| 3   | Submit the default details and complete brief.                                    | The confirmation thanks Maya Chen, the person who submitted. | The confirmation says “Thanks, Northline.”                            |

## Common Table · `/class-registration`

Use **Maya Chen** and **maya@example.com**. Leave the session at Saturday unless the reproduction says otherwise.

| #   | Reproduction                                    | Expected                                   | Actual                                             |
| --- | ----------------------------------------------- | ------------------------------------------ | -------------------------------------------------- |
| 1   | Enter **4** seats and select **Reserve seats**. | All four advertised seats can be reserved. | The form says that number of seats is unavailable. |
| 2   | Select **Sunday, 14:00** and reserve one seat.  | The confirmation shows Sunday at 14:00.    | It shows Saturday at 10:00.                        |
| 3   | Reserve **2** seats for Saturday.               | The confirmation shows two seats.          | It shows three seats.                              |

## Margin Goods · `/paper-shop`

| #   | Reproduction                                                                | Expected                                                                 | Actual                                                            |
| --- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| 1   | Type `Planner` into **Search products**.                                    | Weekly Planner appears regardless of capitalization.                     | The page says “No products found.” Searching for `planner` works. |
| 2   | Check **In stock only**.                                                    | The four items available to buy appear.                                  | Only Index Cards, the sold-out item, appears.                     |
| 3   | Set **Sort by** to **Price: high to low**.                                  | Desk Set (€50) is first and Index Cards (€12) is last.                   | Index Cards is first and Desk Set is last.                        |
| 4   | Add one Weekly Planner and use its **+** button in the basket once.         | The quantity increases to two and the subtotal is €36.                   | The quantity increases to three and the subtotal is €54.          |
| 5   | Add only Desk Set to the basket.                                            | The €50 subtotal qualifies for free shipping.                            | Shipping is €6 and the total is €56.                              |
| 6   | Add one Weekly Planner and apply `MARGIN10`.                                | The 10% discount reduces the €24 total to €22.20, including €6 shipping. | The basket says “10% discount applied” and still shows €24.       |
| 7   | Use **Add to basket** twice on Weekly Planner, then select **Place order**. | The confirmation shows two items.                                        | The confirmation shows one item.                                  |

## Alder Rail · `/rail-booking`

**Default booking.** Keep the prefilled stations and date and search for one adult. Select outbound train **AR110** (€30), then **Continue to passengers**. Enter first name **Maya**, last name **Chen**, and contact email **maya@example.com**. Select **Review journey**. For additional passengers, supply a first and last name for each. The date fields use days relative to the browser’s local date.

| #   | Reproduction                                                                                                                                                                                  | Expected                                                             | Actual                                                                    |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 1   | Select **Swap stations** on the planner with the defaults.                                                                                                                                    | The planner shows Cedar Quay to Alder Central.                       | Both stations become Cedar Quay.                                          |
| 2   | Set **Journey type** to **Return**. Choose a return date one day before the departure date, with both dates in the future, then select **Find trains**.                                       | The planner rejects the return date.                                 | The results show trains for both dates, with the return before departure. |
| 3   | Find trains with the defaults and check **Direct trains only**.                                                                                                                               | AR214 and AR309 remain.                                              | Only AR110 and AR414 appear, each with a change.                          |
| 4   | Find trains with the defaults and choose **Earliest arrival**.                                                                                                                                | AR214, arriving at 10:25, is first.                                  | AR110, arriving at 11:45, is first.                                       |
| 5   | Set **Adults** to 0 and **Seniors** to 1, then find trains.                                                                                                                                   | AR110 costs €22.50 with the advertised 25% senior discount.          | AR110 costs the full €30.                                                 |
| 6   | Choose **Return**, select AR110 outbound and AR214 return, then reach review with no extras or voucher.                                                                                       | The total is €74 (€30 outbound plus €44 return).                     | Both fares are listed, but the total is €30.                              |
| 7   | During the default booking, select **Window** before review.                                                                                                                                  | Review shows Window.                                                 | Review shows Aisle.                                                       |
| 8   | During the default booking, select **Quiet coach** before review.                                                                                                                             | Review shows Quiet coach.                                            | Review shows Standard coach.                                              |
| 9   | Set **Children** to 1 alongside the default adult. Select AR110 and enter **16** as the child’s age on the passenger form. Complete all other required details and select **Review journey**. | Age 16 is rejected because child fares apply to ages 5–15.           | Review lists a 16-year-old child on the half-fare booking.                |
| 10  | Finish the default booking steps through review.                                                                                                                                              | The passenger is listed as Maya Chen.                                | The passenger is listed as Maya Maya.                                     |
| 11  | During the default booking, choose **Station collection** before review.                                                                                                                      | Review shows Station collection.                                     | Review shows Email.                                                       |
| 12  | During the default booking, select **Bicycle reservation (+€5)** before review.                                                                                                               | The bicycle line is €5 and the total is €35.                         | The bicycle line is €10 and the total is €40.                             |
| 13  | During the default booking, select **Flexible fare (+€8)** before review.                                                                                                                     | The total is €38.                                                    | The €8 line is listed but the total stays €30.                            |
| 14  | Change the planner’s departure date to one day after the prefilled date. Reach review, then select **Edit journey**.                                                                          | The planner retains the date used for the search.                    | The planner restores the original prefilled date.                         |
| 15  | On review for the default booking, apply voucher `ALDER10`.                                                                                                                                   | The advertised 10% discount is €3 and the total is €27.              | The voucher deducts €10 and the total is €20.                             |
| 16  | On review for the default booking, select **Travel wallet** and then **Pay and book**.                                                                                                        | The confirmation shows Travel wallet.                                | The confirmation shows Card.                                              |
| 17  | Select **Pay and book** on the default review, note the reference, then select **View booking**.                                                                                              | The reference matches on both screens.                               | Confirmation shows AR63030 and booking details shows AR6303.              |
| 18  | Open **My trips** → **AR4821**, select **Download return ticket**, then open the downloaded text file.                                                                                        | The ticket shows Birch Junction → Alder Central and the return date. | It shows Alder Central → Birch Junction and the outbound date.            |
| 19  | Open **My trips** and choose **Past** in the **Trips** filter.                                                                                                                                | The completed booking AR2197 appears.                                | The list shows upcoming bookings AR4821 and AR5063.                       |
| 20  | Open **My trips** and choose **Earliest departure**.                                                                                                                                          | AR4821 appears before AR5063.                                        | AR5063 remains first.                                                     |
| 21  | Open **My trips** → **AR4821** and select **Cancel booking** → **Confirm cancellation**.                                                                                                      | The booking’s status becomes Cancelled.                              | The cancellation message appears, but the status still reads Confirmed.   |
| 22  | Find trains with the defaults, select **Save route**, then return to **Plan a journey**.                                                                                                      | Saved routes shows Alder Central → Cedar Quay.                       | It shows Cedar Quay → Alder Central.                                      |
