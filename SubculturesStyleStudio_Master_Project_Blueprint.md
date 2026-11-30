# SubculturesStyleStudio --- Master Project Blueprint

**Document type:** Product Requirements Document (PRD) + Technical
Direction Document (TDD) + implementation roadmap\
**Status:** Working source of truth for implementation\
**Version:** 1.0\
**Date:** 29 November 2026

------------------------------------------------------------------------

## 1. Purpose of this document

This document defines the product, customer experience, functional
requirements, technical direction, operational workflows, and
implementation sequence for **SubculturesStyleStudio**.

It is intended to be the primary project handoff for coding assistants
and developers. A builder should be able to use it to understand what is
being built, why it exists, how the major features relate, what must be
included in the first release, and which decisions must not be silently
invented.

This document should be used alongside the separate
**SubculturesStyleStudio Gemini Asset Library Brief**. That companion
document governs visual asset creation, asset organization, visual
standards, file naming, approval states, and the internal
asset-production workflow. This blueprint describes how those assets are
used by the product.

### How to interpret requirements

-   **CONFIRMED** --- explicitly established by the owner.
-   **RECOMMENDED** --- a proposed implementation or product decision
    intended to meet the requirements affordably and maintainably. Do
    not treat it as owner approval if it changes customer-facing policy
    or business operations.
-   **OPEN DECISION** --- requires owner confirmation before the
    relevant feature is finalized.
-   **FUTURE** --- intentionally not required for the first launch.
-   **OUT OF SCOPE** --- do not build unless the owner explicitly
    changes the scope.

When information is not defined, make the smallest reasonable,
reversible implementation choice, document it, and avoid adding paid
services or unnecessary complexity. Do not invent business policies,
prices, product promises, or legal terms.

------------------------------------------------------------------------

# PART I --- PRODUCT DEFINITION

## 2. Product overview

### 2.1 The concept

SubculturesStyleStudio is an expressive, fashion-focused online
experience for people interested in Y2K fashion, Alternative fashion,
and earthy Fairycore/Fairy Grunge aesthetics.

The website combines:

1.  A free style-discovery quiz.
2.  A free, browser-based fashion dress-up game.
3.  An online shop selling one-of-a-kind, physically curated fashion
    bundles.
4.  A post-purchase personalization experience that helps the owner
    curate each customer's actual bundle.
5.  A customer-facing experience for returning to complete an order
    questionnaire.
6.  A future customer fit-photo gallery presented like an online fashion
    magazine.

The experience should feel like a combination of a personal shopper, a
fashion editorial, and a custom-curated closet/dress-up game from the
2000s. It should be fun to explore even when someone is not ready to
buy.

### 2.2 What the business sells

**The products are the physical fashion bundles.** The quiz and dress-up
game are free website features that help visitors explore the styles and
engage with the brand.

The three bundle aesthetics are:

-   Y2K
-   Fairycore / Fairy Grunge / earthy fairy-inspired
-   Alternative

Each bundle is custom-curated by the owner. Items are physically
sourced, primarily from thrift and vintage shops, and sometimes from new
inventory or the owner's own alternative store in Florida.

The bundles are intended to be unique and one-of-a-kind. Listing photos
are examples of previous bundles or inspiration; they are not a promise
that the pictured items will be included in a future order.

### 2.3 Audience

**Confirmed target audience:** Primarily women and girls approximately
16--29 years old who are interested in fashion, internet culture, Y2K
nostalgia, alternative fashion, and earthy/fairy-inspired fashion.

The experience should be welcoming to people whose style blends
aesthetics. Do not force customers into rigid fashion categories or
imply that one quiz result fully defines their personal style.

Because the intended audience includes minors, the implementation must
use privacy-conscious defaults and must not assume that every customer
is an adult. Public photo submissions, marketing consent, and collection
of personal information require particular care.

### 2.4 Business goals

-   Sell custom-curated physical fashion bundles.
-   Make the brand enjoyable and memorable before a purchase.
-   Help customers communicate their style and fit preferences clearly.
-   Make it easier for the owner to curate bundles that feel personal.
-   Build a recognizable visual identity around the three fashion
    aesthetics.
-   Keep the website inexpensive to operate and straightforward to
    maintain.
-   Avoid a monthly subscription-heavy business stack.

### 2.5 Product principles

1.  **Fashion first.** The website should feel like a fashion brand and
    interactive closet, not a generic ecommerce template.
2.  **Playful but polished.** Nostalgic Y2K inspiration should feel
    intentional and editorial, not cluttered or childish.
3.  **Style is fluid.** Customers can blend aesthetics; the product must
    not lock them into one identity.
4.  **Free discovery, paid physical product.** Quizzes and dress-up play
    are free. Revenue comes from the physical bundles.
5.  **Personal curation.** The questionnaire and dress-up game inform
    the owner's selection; they do not automatically generate or
    guarantee specific items.
6.  **Low operating cost.** Prefer free tiers, static assets, and small
    serverless components. Avoid adding recurring services without a
    clear need.
7.  **Owner control.** The owner should be able to manage orders and
    fulfillment without needing to edit code for routine work.
8.  **No unnecessary AI at runtime.** The website does not need AI image
    generation, image recognition, or customer-photo processing.

------------------------------------------------------------------------

## 3. Products, pricing, and policies

### 3.1 Product catalog

The store has three primary product aesthetics:

  -----------------------------------------------------------------------
  Product                             Description
  ----------------------------------- -----------------------------------
  Y2K Style Bundle                    A custom-curated physical bundle
                                      inspired by Y2K fashion.

  Fairycore Style Bundle              A custom-curated physical bundle
                                      inspired by earthy, whimsical,
                                      fairy-grunge, and vintage-hippie
                                      influences.

  Alternative Style Bundle            A custom-curated physical bundle
                                      inspired by alternative fashion,
                                      including goth, punk, grunge, and
                                      emo influences.
  -----------------------------------------------------------------------

The three aesthetics share the same bundle size structure and pricing.

### 3.2 Bundle tiers

The following prices and quantities are the owner's stated
historical/current intended structure. Treat them as the approved
working catalog unless the owner later changes them.

  Tier                             Contents   Price
  -------- -------------------------------- -------
  Mini       2 clothing items + 1 accessory    \$75
  Small      3 clothing items + 1 accessory    \$95
  Medium     5 clothing items + 1 accessory   \$175

-   Shipping was previously described as free for all tiers. **Confirm
    before launch** that free shipping remains the policy and that the
    prices still cover expected shipping costs.
-   The same three tiers apply to Y2K, Fairycore, and Alternative.
-   Do not create different pricing or quantities by aesthetic.
-   Do not treat the free style quiz or dress-up game as products, paid
    add-ons, or digital downloads.

### 3.3 Product listing content

Each listing should clearly explain:

-   The aesthetic and general fashion direction.
-   The tier and number of clothing items/accessories.
-   That the bundle is individually curated.
-   That items are sourced from thrift/vintage inventory and may
    sometimes be new.
-   That listing photos show examples or inspiration and do not
    guarantee identical items.
-   That customers must complete a post-purchase personalization
    questionnaire.
-   That customers should provide their best available size information.
-   That a customer's answers, style preferences, and dress-up choices
    guide curation but do not guarantee an exact item, brand, color, or
    outfit.
-   The one-of-a-kind nature of the bundle.

Do not imply that a customer is buying the exact clothing pictured in a
sample listing.

### 3.4 Sizing and personalization

Customers must provide a size approximation as part of the
order/personalization process. The post-purchase questionnaire includes:

-   Top size.
-   Bottom size, entered as free text.
-   Favorite colors, selectable from a list.
-   Disliked colors/styles/items and absolute no-gos, entered in an
    open-ended field.
-   A masculine-to-feminine styling preference slider, with a way to
    select or express a mix.
-   Additional aesthetic/substyle preferences described in Section 7.

The owner has stated that customers who do not complete the
questionnaire will be sent free-size or XL items. This is a current
operational intention, but the exact wording, timing, and customer
notification policy should be confirmed before launch. Do not silently
replace it with a different default.

### 3.5 Returns and exchanges

Prior listing language stated that curated bundles are non-refundable
because they are personally curated, while customers could contact the
seller about an issue and exchanges might be possible if the buyer paid
shipping both ways.

**This is historical policy copy, not a finalized legal policy.** Do not
publish it as definitive without owner review. The final policy must be
checked against applicable consumer-protection rules and
payment-provider requirements. The website should have a clearly
accessible shipping, returns, and contact policy before accepting live
orders.

### 3.6 Inventory and uniqueness

-   Bundles are curated individually rather than selected from a fixed
    set of identical inventory.
-   The product listing's example photos are illustrative.
-   The system should not promise that a specific sample item remains in
    stock.
-   The first version does not need a complex per-garment inventory
    system.
-   The owner needs a way to track the customer's order, tier,
    aesthetic, questionnaire, and fulfillment status.
-   If inventory management becomes necessary later, add it as a
    separate feature rather than overbuilding the initial store.

------------------------------------------------------------------------

# PART II --- BRAND AND CUSTOMER EXPERIENCE

## 4. Brand identity and visual direction

### 4.1 Overall art direction

The website should be visually rich, expressive, nostalgic, and
fashion-oriented. It should not look like a generic ecommerce starter
template, an overly minimal portfolio, a sterile dashboard, or a grey
corporate SaaS interface.

The main inspiration is early-2000s fashion websites, magazine/editorial
layouts, nostalgic internet culture, and dress-up games. The site can
have a cyber/Y2K influence, but should not become a futuristic control
panel.

Use deliberate composition, decorative details, typography, textures,
borders, and layered visual elements. Maintain readable content and
usable navigation.

### 4.2 Three visual themes

The site has three selectable visual themes. Y2K is the default.

#### Y2K --- default theme

-   Pink-forward, glamorous, feminine, playful, nostalgic.
-   Glossy details, rhinestones, hearts, bows, stars, magazine-inspired
    accents.
-   Restrained cyber influence.
-   Should feel like a polished Y2K fashion site, not a generic neon
    cyberpunk interface.
-   Avoid excessive grey, sterile minimalism, and overuse of futuristic
    UI motifs.

#### Alternative theme

-   Edgy, rebellious, fashion-forward.
-   Can draw from goth, punk, grunge, and emo fashion.
-   Black, charcoal, deep plum, burgundy, silver, dark lace, mesh,
    plaid, distressed textures, chains, and related details.
-   Has attitude and bite, but should not become exclusively vampire,
    horror, or Halloween imagery.

#### Fairycore / Fairy Grunge / earthy theme

-   Moody, earthy, mystical, delicate but slightly edgy.
-   Can draw from earthy goth-hippie, vintage hippie, fairy grunge, and
    soft mystical fashion.
-   Muted forest green, moss, olive, brown, charcoal, dusty mauve, faded
    cream, and related natural tones.
-   Subtle fairy details and worn-in textures.
-   Must not look like cheerful generic boho, cottagecore, festival
    hippie, renaissance-fair costume, tacky fairy imagery, or overly
    pastel fairycore.

### 4.3 Theme-switching behavior

The theme selector should be visible and easy to access across the site.

Switching the theme changes visual presentation, including:

-   Typography/font pairing.
-   Buttons and interaction states.
-   Decorative imagery and ornaments.
-   Textures, borders, and small visual details.
-   Cursor treatment where appropriate and accessible.
-   Small transitions/animations.

Switching a visual theme must **not**:

-   Change the customer's selected product.
-   Change their quiz result.
-   Change their order.
-   Imply that they have selected or purchased that aesthetic.
-   Reset game progress or form data.

The three-doll hero artwork and compact logo remain consistent across
themes. Theme changes should affect the surrounding design, not replace
the core brand identity.

### 4.4 Core brand artwork

The brand identity uses three original fashion dolls posed together,
inspired by the attitude and proportions of early-2000s fashion dolls
without copying any protected character, logo, or proprietary design.

The three dolls represent the brand's three style directions:

-   Y2K
-   Alternative
-   Fairy Grunge / earthy Fairycore

Required brand assets include:

-   A wide hero composition with all three dolls, suitable for the
    homepage.
-   A compact/tighter composition of the same trio for the logo or small
    brand placements.
-   Supporting individual and group assets where useful.

The dolls should retain attitude, expressive large eyes and lips, and
fashionable styling, while remaining clearly original. Avoid direct
Bratz character likeness or copied branded elements.

The exact asset production and approval workflow is in the companion
Asset Library Brief.

------------------------------------------------------------------------

## 5. Main navigation and information architecture

### 5.1 Navigation requirements

The main navigation should make the following experiences discoverable:

-   Home
-   Shop / Style Bundles
-   Style Quiz
-   Dress Up
-   About
-   FAQ
-   Contact

The top menu should include direct access to **Quiz** and **Dress Up**.
The subculture/theme selector should be prominent and available across
pages.

A returning-customer entry point should let customers return to complete
their post-purchase questionnaire.

The final page labels and exact URL structure can be chosen during
implementation, but the underlying functions must remain easy to find.

### 5.2 Proposed sitemap

  ------------------------------------------------------------------------
  Page / route             Purpose                 Release
  ------------------------ ----------------------- -----------------------
  `/`                      Brand homepage, hero,   MVP
                           introduction, entry     
                           points to quiz, game,   
                           and bundles             

  `/shop`                  Browse the three        MVP
                           physical bundle         
                           aesthetics and tiers    

  `/shop/y2k`              Y2K bundle details,     MVP
                           tiers, sample imagery,  
                           purchase entry          

  `/shop/fairycore`        Fairycore bundle        MVP
                           details, tiers, sample  
                           imagery, purchase entry 

  `/shop/alternative`      Alternative bundle      MVP
                           details, tiers, sample  
                           imagery, purchase entry 

  `/quiz`                  Free public             MVP
                           style-discovery quiz    

  `/quiz/results`          Display style-discovery MVP
                           result and relevant     
                           bundle links            

  `/dress-up`              Free browser-based doll MVP
                           dress-up game           

  `/order-questionnaire`   Returning customer      MVP
                           enters order lookup     
                           details and completes   
                           questionnaire           

  `/about`                 Brand story and         MVP
                           curation approach       

  `/faq`                   Sizing, curation,       MVP
                           photos, ordering,       
                           shipping,               
                           questionnaire, and      
                           policy explanations     

  `/contact`               Customer                MVP
                           support/contact         
                           information             

  `/privacy`               Privacy notice          MVP

  `/terms`                 Terms and conditions    Before launch

  `/shipping-returns`      Shipping, returns, and  Before launch
                           exchange policy         

  `/gallery`               Customer fit-photo      FUTURE
                           fashion                 
                           magazine/gallery        

  `/admin`                 Private owner order     MVP operational
                           management              requirement
  ------------------------------------------------------------------------

These are logical routes, not a mandate to create a separate static HTML
file for every route. A single frontend application can render multiple
routes.

### 5.3 Homepage content structure

Recommended homepage order:

1.  Main brand hero featuring the three dolls.
2.  Short brand statement explaining custom-curated style bundles.
3.  Prominent paths into the three aesthetics.
4.  Free style quiz invitation.
5.  Dress-up game invitation.
6.  Explanation of how custom bundles work.
7.  Featured bundle tiers or product cards.
8.  Short brand/about section.
9.  Customer gallery teaser only when the gallery exists and is ready.
10. Footer with FAQ, contact, policies, and social links.

The homepage should make it immediately clear that the physical style
bundles are for sale while the quiz and game are free experiences.

------------------------------------------------------------------------

## 6. Customer journeys

### 6.1 Visitor who is exploring

1.  Visitor arrives at the homepage.
2.  Visitor sees the brand identity and three aesthetics.
3.  Visitor can switch the site's visual theme without changing any
    product choice.
4.  Visitor can take the free style-discovery quiz.
5.  Visitor sees a result that may include a primary style and blended
    influences.
6.  Visitor can explore the relevant bundle listing.
7.  Visitor can play the free dress-up game without purchasing.

### 6.2 Visitor who purchases a bundle

1.  Customer chooses Y2K, Fairycore, or Alternative.
2.  Customer selects Mini, Small, or Medium.
3.  Customer reviews the item count, price, sample-photo disclaimer,
    shipping terms, and curation explanation.
4.  Customer checks out through Stripe.
5.  The server confirms the payment through a verified Stripe webhook.
6.  The system creates/updates the order record and gives the customer
    an order reference.
7.  Customer is directed to the post-purchase questionnaire, with a
    clear explanation that it helps the owner curate the physical
    bundle.
8.  Customer completes the aesthetic-specific questionnaire and can use
    the expanded dress-up closet as an additional visual expression of
    their preferences.
9.  The questionnaire is saved against the order.
10. Owner reviews the order, questionnaire, and any saved doll
    reference.
11. Owner curates and ships the bundle.
12. Customer receives order updates according to the final operational
    email workflow.

### 6.3 Customer who leaves before completing the questionnaire

1.  Customer pays successfully.
2.  The order is stored even if the questionnaire is not completed.
3.  Customer can return through the questionnaire-return page.
4.  Customer supplies the order number and the additional verification
    detail selected for launch.
5.  The system retrieves only the matching order's questionnaire state.
6.  Customer can complete the questionnaire.
7.  If they never complete it, the stated fallback is free-size or XL
    items. The timing and customer reminders need owner confirmation.

Do not expose order details merely because someone knows an order
number. Use a second verification factor, such as the checkout email
plus an emailed one-time link/code, or another secure approach selected
during implementation.

### 6.4 Returning visitor who wants to save a doll

1.  Visitor plays the free dress-up game.
2.  Visitor chooses to save a doll.
3.  The site asks for an email address.
4.  The saved doll is associated with a customer profile keyed to that
    email.
5.  The visitor can save multiple dolls.
6.  The visitor can later retrieve their saved dolls through an
    email-based access flow.

The owner wants email-based profiles rather than traditional
username/password accounts. Do not introduce passwords or a full account
system without a demonstrated need.

**Marketing consent must be separate from the functional act of saving a
doll.** Saving a doll should not silently enroll someone in marketing.
Provide a separate, optional, unchecked marketing opt-in if the business
wants to add people to its mailing list. This is especially important
because some users may be under 18.

------------------------------------------------------------------------

# PART III --- QUIZZES, GAME, AND PERSONALIZATION

## 7. Free public style-discovery quiz

### 7.1 Purpose

The public quiz is a **free engagement and discovery feature**, not a
product. It is available to visitors whether or not they purchase a
bundle.

Its purpose is to help visitors explore which fashion aesthetics and
combinations appeal to them, then direct them toward relevant parts of
the site.

### 7.2 Quiz behavior

-   The quiz should feel visual, enjoyable, and fashion-oriented.
-   Use fashion references, visual comparisons, and editorial-style
    imagery where appropriate.
-   It should be able to recognize blended preferences rather than
    forcing a single rigid category.
-   Results can present a dominant style and secondary influences or
    percentages if the scoring design supports them.
-   Results should link to the relevant bundle listings and allow the
    visitor to continue exploring.
-   The quiz should not imply that a result is a diagnosis, identity
    label, or fixed definition of the person.
-   The quiz must not require a purchase.
-   The quiz must not charge a fee or be represented as a downloadable
    product.

### 7.3 Question and scoring design

The owner expects the quiz questions and scoring approach to be designed
as part of the implementation process. A coding AI may propose and
implement an appropriate question set and scoring system without
requiring the owner to supply a prewritten questionnaire.

Implementation requirements:

-   Keep question content separate from quiz rendering code.
-   Keep scoring rules separate from question presentation.
-   Make it possible to edit questions, answer options, image
    references, and scoring weights without rewriting the quiz engine.
-   Support multiple style signals and mixed results.
-   Ensure every answer maps intentionally to one or more style signals.
-   Do not make a result depend on a single answer unless explicitly
    designed that way.
-   Provide a clear result explanation and useful next steps.
-   Test the scoring with representative answer combinations, including
    mixed-style combinations and ties.

The exact question set, final scoring weights, result copy, and whether
to display percentages are **implementation design decisions**, not
confirmed business policies. Propose them for review and document the
selected approach.

### 7.4 Saving quiz results

Quiz results should be savable to a customer profile when the visitor
provides an email address or when the result is associated with an
existing customer/order.

The result should be linkable to the relevant order number when an order
exists. A visitor should still be able to take the quiz without creating
an account.

Do not require email just to view a quiz result unless the owner
explicitly approves that change.

------------------------------------------------------------------------

## 8. Post-purchase personalization questionnaire

This questionnaire is separate from the free public quiz.

### 8.1 Purpose

The post-purchase questionnaire gathers practical sizing and curation
preferences for the physical bundle. It is used by the owner to select
actual garments and accessories.

The questionnaire is specific to the aesthetic purchased, but it should
allow blended preferences.

### 8.2 Shared required questions

The questionnaire should collect:

1.  **Top size** --- selectable size options, with a way to communicate
    a nonstandard fit.
2.  **Bottom size** --- free-text input, as explicitly requested by the
    owner.
3.  **Favorite colors** --- selectable options; allow multiple
    selections.
4.  **Dislikes / absolute no-gos** --- open-ended text field.
5.  **Masculine-to-feminine styling preference** --- slider or
    equivalent control that allows a middle/mixed preference.
6.  **Additional style preferences** --- aesthetic-specific questions
    described below.

The interface should explain why the information is being requested and
that the answers guide curation rather than guarantee specific garments.

### 8.3 Aesthetic-specific substyles

The questionnaire should change based on the aesthetic purchased.

**Y2K substyle signals:** - McBling - All-pink Y2K - Cyber Y2K

**Fairycore substyle signals:** - Grungy / earthy - Feminine /
fairy-inspired - Vintage hippie

**Alternative substyle signals:** - Goth - Punk - Grunge - Emo

These are curation signals, not mutually exclusive identities. Questions
should let the customer express a dominant preference and combinations.

### 8.4 Questionnaire data and order linkage

-   Every questionnaire must be linked to a specific order.
-   Store the order identifier and customer reference with the answers.
-   Save progress so a customer can leave and return.
-   A returning customer must be able to finish an incomplete
    questionnaire.
-   The order number is part of the return flow, but order number alone
    is not sufficient authentication.
-   The owner must be able to see whether the questionnaire is not
    started, in progress, or complete.
-   The owner should be able to review the final submitted answers in
    the admin interface.
-   Questionnaire edits after submission, reopening, and fulfillment
    lock behavior are open decisions. A reasonable initial approach is
    to allow edits until the owner marks the order as being
    curated/locked, but this requires owner approval.

### 8.5 Incomplete questionnaire fallback

The owner's stated fallback for customers who do not complete the
questionnaire is to send free-size or XL items.

The system should: - Clearly show the questionnaire completion state to
the owner. - Make incomplete answers visible. - Avoid treating a
partially completed questionnaire as complete. - Allow the owner to
identify orders requiring follow-up. - Support a reminder workflow if
the owner chooses to use one.

Do not automatically send reminders or impose a completion deadline
until the owner confirms the timing and wording.

------------------------------------------------------------------------

## 9. Dress-up game

### 9.1 Purpose

The dress-up game is a free, browser-based feature inspired by
early-2000s fashion dress-up games and the Stardoll-style closet
experience.

It gives visitors a playful way to experiment with outfits and gives
bundle customers another way to communicate the style they want.

### 9.2 Core game requirements

-   One original 2D fashion doll.
-   Cartoon fashion-doll aesthetic with early-2000s dress-up-game
    inspiration.
-   Customizable skin tone.
-   Multiple hairstyles.
-   Clothing items.
-   Shoes.
-   A selection of accessories.
-   Layered clothing and accessories must render in the correct visual
    order.
-   Visitors can mix items across all three aesthetic closets.
-   The game must work in a modern mobile and desktop browser.
-   The game is free and does not require a purchase.

### 9.3 Free-play and post-purchase modes

**Free-play mode:** - All three aesthetic closets are available. - The
available selection is smaller than the expanded post-purchase
selection. - The user can mix and match pieces across aesthetics.

**Post-purchase mode:** - The same doll/game is used. - The customer
receives access to a few additional clothing options. - The purchased
aesthetic's closet is the primary/default closet. - Other aesthetic
closets remain accessible. - The customer can still blend styles.

The expanded closet is a small enhancement, not a separate paid digital
product. The physical bundle purchase unlocks the enhanced experience as
part of the customer journey.

### 9.4 Asset count and production

The initial target is approximately **20 clothing/game items per
aesthetic**, with a few additional options available in the
post-purchase experience. This is an approximate production target, not
a requirement to block launch if a smaller polished set is more
practical.

The owner will create game assets through an internal production
workflow: 1. Photograph real clothing or use appropriate visual
references. 2. Use AI-assisted image creation/editing outside the
website to convert the clothing into a consistent game-asset style. 3.
Review and approve the resulting asset. 4. Export a transparent image
suitable for the game. 5. Add it to the asset manifest and game catalog.

The website itself does not need to run AI image generation, image
recognition, or photo-to-game conversion.

### 9.5 Technical game structure

Recommended implementation: - Use a layered 2D composition in the
browser. - Keep the doll base, hair, tops, bottoms, dresses, shoes, and
accessories as separate assets where practical. - Use transparent PNG or
WebP assets with transparency where supported by the chosen pipeline. -
Establish a fixed doll canvas, coordinate system, anchor points, and
layer order before producing large batches of clothing assets. - Use a
data-driven item catalog rather than hardcoding each clothing item into
the interface. - Each item should have metadata such as item ID,
aesthetic, category, asset path, layer, z-index/order, unlock state, and
tags. - The game UI should support selecting categories, browsing items,
applying/removing an item, resetting the doll, and saving the current
outfit. - Ensure the game remains usable on touchscreens.

Do not begin large-scale clothing asset production until the doll base
proportions and alignment/layer system have been approved.

### 9.6 Saving dolls

-   A visitor can play without providing an email.
-   To save a doll, the visitor provides an email address.
-   A customer profile is created or retrieved using that email.
-   Users can save unlimited dolls, subject to reasonable technical
    storage limits and abuse protection.
-   Saved dolls store item IDs and configuration data, not a flattened
    screenshot alone.
-   Saved dolls should be retrievable through an email-based secure
    access mechanism.
-   Marketing consent is a separate optional choice and must not be
    bundled into the save action.

### 9.7 Explicitly excluded game feature

**Do not build a customer-facing feature that takes a customer's own
clothing photos and automatically converts them into dress-up-game
assets.**

The photo-to-game process is an internal asset-production workflow
performed by the owner. Customers are not uploading their wardrobes for
automated conversion.

------------------------------------------------------------------------

## 10. Customer profiles and data relationships

### 10.1 Account philosophy

The owner does not want a traditional account system with usernames and
passwords.

Use an email-based customer identity/profile approach. The system should
support: - Saved quiz results. - Saved dolls. - Orders. - Questionnaire
responses. - Email-based return access.

### 10.2 Recommended identity approach

Recommended: passwordless email verification, such as a short-lived
one-time code or secure magic link.

Do not expose personal order or saved-doll data based only on a guessed
email or order number. Access tokens should expire and should be scoped
to the appropriate customer/order.

The exact email delivery provider and authentication flow are technical
decisions to be finalized based on free-tier availability,
deliverability, and maintenance burden.

### 10.3 Conceptual data model

The initial data model should support these entities:

**Customer** - Internal ID - Email (normalized) - Created timestamp -
Optional display name - Marketing consent state and timestamp, if opted
in - Email verification state

**Order** - Internal ID - Public order reference - Stripe
checkout/session/payment references - Customer ID - Product aesthetic -
Tier - Price in cents - Payment status - Fulfillment status - Shipping
details required for fulfillment - Created/updated timestamps

**Questionnaire** - Internal ID - Order ID - Customer ID - Top size -
Bottom size free text - Favorite colors - No-go/dislike text -
Masculine/feminine preference value - Aesthetic-specific style signals -
Completion status - Submitted timestamp - Updated timestamp

**QuizResult** - Internal ID - Customer ID, nullable for anonymous
result - Result data / style signal values - Quiz version - Created
timestamp

**SavedDoll** - Internal ID - Customer ID - Name/label (optional) - Doll
configuration/item IDs - Created/updated timestamps

**Product / Tier configuration** - Product aesthetic - Tier - Item
quantity - Accessory quantity - Price in cents - Active/inactive state

**GameItem** - Item ID - Category - Aesthetic - Asset path -
Layer/order - Tags - Free/post-purchase availability - Active state

### 10.4 Data minimization

Only collect information needed to fulfill the order, support the
customer, or provide the feature they request. Avoid collecting birth
dates, precise location, or other unnecessary personal data.

Do not put sensitive personal information into analytics events or
public URLs. Do not store payment card data; Stripe handles payment
information.

------------------------------------------------------------------------

# PART IV --- STORE, ADMIN, AND OPERATIONS

## 11. Ecommerce and checkout

### 11.1 Payment provider

**Confirmed:** Stripe.

Use Stripe-hosted Checkout or an appropriately supported embedded
checkout flow. The implementation must not handle raw card numbers or
store card details.

### 11.2 Checkout requirements

-   Customer selects aesthetic and tier.
-   Price and item quantities are shown clearly before checkout.
-   The backend validates product/tier/price. Never trust a price
    supplied only by the browser.
-   Stripe Checkout session is created server-side.
-   The order is not marked paid based only on the browser's success
    redirect.
-   A verified Stripe webhook confirms payment and updates the order.
-   Webhook handling must be idempotent so retries do not create
    duplicate orders.
-   The customer receives a clear confirmation and a path to the
    post-purchase questionnaire.
-   Failed, canceled, or abandoned checkout must not create a paid
    order.
-   Store Stripe IDs needed for reconciliation, but never store card
    data.

### 11.3 Order status model

Recommended initial statuses:

**Payment status** - Pending - Paid - Failed - Refunded - Partially
refunded (if needed)

**Fulfillment status** - Awaiting questionnaire - Ready for curation -
Curating - Ready to ship - Shipped - Completed - On hold / needs owner
attention

Keep payment state and fulfillment state separate. A paid order can
still be awaiting questionnaire or curation.

### 11.4 Shipping

The bundles are physical products. The system must collect the shipping
information needed to fulfill an order.

The owner has previously described free shipping. Confirm this policy
and the supported shipping regions before launch.

Do not invent shipping rates, delivery promises, international
availability, carrier integrations, or tracking integrations. Start with
a simple owner-managed fulfillment process if that meets the business
need.

------------------------------------------------------------------------

## 12. Owner admin interface

The owner initially described admin requirements as undecided. However,
an owner-facing order management workflow is a practical requirement for
operating the store. Build the smallest useful private admin interface
rather than a large ecommerce management suite.

### 12.1 MVP admin capabilities

The owner should be able to:

-   Sign in securely.
-   View a list of orders.
-   Search/filter by order reference, customer email, aesthetic, tier,
    payment status, and fulfillment status.
-   Open an order.
-   View product/tier, payment status, customer shipping details, and
    order timestamps.
-   See questionnaire completion status.
-   Read questionnaire answers.
-   See saved doll configuration/reference if the customer linked one to
    the order.
-   Update fulfillment status.
-   Add private internal notes.
-   See incomplete questionnaires requiring follow-up.
-   View Stripe payment reference and open the corresponding Stripe
    record where practical.

### 12.2 Admin security

-   Admin routes and API endpoints must require authentication and
    authorization.
-   Do not rely on hiding the admin link.
-   Do not expose admin API keys or secrets in frontend code.
-   Use secure sessions or an equivalent secure authentication approach.
-   Apply rate limits to login and sensitive endpoints.
-   Log important order state changes.
-   Validate all admin inputs server-side.

### 12.3 Avoid overbuilding

Do not initially build: - Multi-staff roles and permissions unless
needed. - Complex warehouse inventory. - Automated
sourcing/purchasing. - Full CRM functionality. - Complex analytics
dashboards. - A drag-and-drop page builder. - A custom payment system.

A clean order list, order detail view, questionnaire review, and
fulfillment status controls are enough for the initial operational
interface.

------------------------------------------------------------------------

# PART V --- TECHNICAL DIRECTION

## 13. Architecture principles

The technical design should prioritize: - Low or no fixed monthly
cost. - Minimal moving parts. - Maintainability by one owner. - Secure
payment and customer-data handling. - Good performance on mobile. - A
data-driven quiz and game. - Clear separation between public content,
customer data, payment processing, and admin functions. - Portability
where practical; avoid unnecessary vendor lock-in.

The owner has experience with Cloudflare Pages and Workers and prefers
to use Cloudflare's free offerings where feasible.

## 14. Recommended initial stack

The following is a **recommended direction**, not a final locked
implementation. Confirm current platform limits, pricing, and feature
availability before launch.

  -----------------------------------------------------------------------
  Layer                   Recommended direction   Reason
  ----------------------- ----------------------- -----------------------
  Frontend                React + Vite +          Component-based UI,
                          TypeScript              interactive quiz/game,
                                                  maintainable structure

  Hosting                 Cloudflare Pages or     Low-cost hosting and
                          Cloudflare Workers      deployment
                          static assets           

  Server/API              Cloudflare Workers      Server-side checkout
                                                  creation, webhook
                                                  handling, secure APIs

  Database                Cloudflare D1           Relational data for
                                                  customers, orders,
                                                  questionnaires, saved
                                                  dolls

  Asset storage           Static assets           Keep game art and site
                          initially; Cloudflare   assets inexpensive
                          R2 if needed            

  Payments                Stripe Checkout +       Secure payment
                          webhooks                processing

  Email                   Select a low-cost/free  Passwordless access and
                          transactional email     order messages
                          provider after          
                          evaluating limits       

  Source control          GitHub                  Version control and
                                                  deployment workflow
  -----------------------------------------------------------------------

Do not introduce a separate backend platform, paid database, CMS, or
authentication subscription unless the requirements cannot be met
reasonably with the proposed stack.

### 14.1 Hosting cost expectations

-   Static hosting may be available at no fixed monthly cost within
    platform limits.
-   D1/R2/Workers usage must be monitored against current free-tier
    limits.
-   Stripe generally charges transaction fees; this is not the same as a
    monthly subscription.
-   Email delivery may have free-tier limits and could become a
    recurring cost.
-   A custom domain has a registration/renewal cost.
-   Do not promise that the entire business can operate forever at zero
    cost. State actual costs and usage limits when verified.

### 14.2 Frontend organization

Recommended high-level structure:

``` text
src/
  app/
    routes/
    layouts/
  components/
    navigation/
    theme/
    forms/
    product/
    quiz/
    dress-up/
  features/
    public-quiz/
    post-purchase-questionnaire/
    customer-profile/
    saved-dolls/
    storefront/
    admin/
  data/
    quiz/
    products/
    game-items/
    themes/
  styles/
    tokens/
    themes/
    global/
  lib/
    api/
    validation/
    formatting/
  types/
workers/
  api/
  stripe/
  auth/
  admin/
public/
  assets/
  game/
```

The exact structure may change, but keep product data, quiz content,
game item metadata, theme tokens, and API logic separate from
presentation components.

### 14.3 Backend API responsibilities

The server/API should handle: - Creating Stripe Checkout sessions. -
Receiving and verifying Stripe webhooks. - Creating/updating orders. -
Looking up orders through a secure verified customer flow. - Saving
questionnaire responses. - Retrieving customer-owned saved dolls. -
Saving and retrieving quiz results where applicable. - Admin
authentication and order operations. - Sending transactional emails if
an email provider is selected.

The frontend must never be trusted to set payment status, grant
post-purchase access, or authorize access to another customer's
information.

### 14.4 Example API surface

Illustrative endpoints only; final naming can vary.

``` text
POST   /api/checkout/session
POST   /api/stripe/webhook

POST   /api/customer/email-access/request
POST   /api/customer/email-access/verify

GET    /api/orders/:publicReference
GET    /api/orders/:publicReference/questionnaire
PUT    /api/orders/:publicReference/questionnaire

GET    /api/customer/saved-dolls
POST   /api/customer/saved-dolls
PUT    /api/customer/saved-dolls/:id
DELETE /api/customer/saved-dolls/:id

POST   /api/quiz-results
GET    /api/quiz-results/:id

GET    /api/admin/orders
GET    /api/admin/orders/:id
PATCH  /api/admin/orders/:id
POST   /api/admin/orders/:id/notes
```

Every customer-specific endpoint must verify that the requester is
authorized for the requested customer/order. Every admin endpoint must
require admin authorization.

------------------------------------------------------------------------

## 15. Database design and integrity

### 15.1 Core relational relationships

Recommended relationships:

-   One customer can have many orders.
-   One order belongs to one customer.
-   One order has zero or one active questionnaire record (or a
    versioned history if edits need auditability).
-   One customer can have many saved dolls.
-   One customer can have many quiz results.
-   An order may optionally reference a saved doll selected by the
    customer.
-   Product/tier configuration is independent of order records so
    catalog changes do not rewrite historical purchases.

### 15.2 Price handling

-   Store prices as integer cents.
-   Store the purchased price on the order as a snapshot.
-   Do not calculate historical order totals from the current product
    catalog.
-   Validate tier, aesthetic, and price on the server before creating
    checkout.
-   Use Stripe's verified event and stored checkout/payment references
    to reconcile payment state.

### 15.3 Questionnaire integrity

-   Validate all structured values server-side.
-   Enforce reasonable maximum lengths for free-text fields.
-   Sanitize or safely render user-provided text; never inject it as
    HTML.
-   Record created/updated/submitted timestamps.
-   Avoid overwriting a completed response without a clear update
    policy.
-   Consider retaining an audit trail if customers can change answers
    after submission.

------------------------------------------------------------------------

## 16. Security, privacy, and abuse prevention

Security is a launch requirement, not a later enhancement.

### 16.1 Required safeguards

-   HTTPS everywhere.
-   Server-side validation for every write operation.
-   Secure Stripe webhook signature verification.
-   Idempotent webhook processing.
-   No secrets in frontend bundles or GitHub.
-   Environment variables/secrets managed through the hosting platform.
-   Admin authentication and authorization.
-   Secure customer email verification.
-   Expiring, single-use access tokens.
-   Rate limiting on email access requests, checkout creation, and
    sensitive endpoints.
-   Restrict CORS to the actual site origin where applicable.
-   Use secure cookie settings if cookies are used.
-   Avoid exposing customer emails, shipping addresses, order details,
    or private questionnaire responses in public routes.
-   Back up/export important order data on a regular schedule.
-   Keep dependencies updated and remove unused packages.

### 16.2 Minors and user-generated content

The intended audience includes ages 16--17. Therefore:

-   Do not assume every user is 18 or older.
-   Do not collect unnecessary personal information.
-   Do not make marketing signup a condition of saving a doll or using
    the quiz.
-   Obtain appropriate permission and rights before publishing customer
    photos.
-   The future gallery needs a moderation and removal process.
-   Before launching public photo uploads, establish an age-appropriate
    consent process and review applicable laws and platform
    requirements.
-   Avoid displaying customer names, location, school, or other
    identifying information alongside photos unless there is a clear,
    consented reason.
-   Consider launching the site without public photo uploads and adding
    the gallery only after the moderation/privacy process is ready.

### 16.3 User-submitted text and images

For MVP, the questionnaire includes text fields but no customer
wardrobe-photo upload.

The future customer fit-photo gallery is separate. If/when built, it
needs: - Explicit upload consent. - Clear permission/license to display
the submitted image. - Moderation before public display. - A way to
request removal. - Secure storage and deletion procedures. - A clear
policy for submissions from minors.

------------------------------------------------------------------------

# PART VI --- ASSET PIPELINE AND CONTENT

## 17. Relationship to the Asset Library Brief

The separate **SubculturesStyleStudio Gemini Asset Library Brief** is
the authoritative companion document for visual asset production.

Use that brief for: - Theme-specific visual standards. - Color and
typography systems. - Asset categories and required asset types. - File
formats and dimensions. - Naming conventions. - Folder organization. -
Asset manifest fields. - Duplicate detection. - Version tracking and
approval states. - Asset production phases. - Doll and clothing asset
preparation.

Do not duplicate or contradict its detailed production rules in code.
Link the two documents in the project repository and keep both updated
when requirements change.

### 17.1 Asset consumption by the website

The website should reference approved assets through a predictable asset
manifest or data catalog.

Recommended metadata: - Asset ID. - Filename/path. - Theme/aesthetic. -
Category. - Intended page/component. - Dimensions. - Format. -
Transparency. - Approval status. - Version. - Related asset
references. - Alt text or accessibility description where applicable.

Do not load assets marked rejected, superseded, or awaiting review into
production.

### 17.2 Performance

-   Optimize images for their display size.
-   Use modern web image formats where suitable.
-   Lazy-load below-the-fold editorial imagery.
-   Preload only critical hero assets.
-   Avoid loading the full game wardrobe before the game is opened.
-   Use thumbnails for closet browsing and load full-size assets only
    when needed.
-   Ensure transparent game assets retain their transparency after
    optimization.

------------------------------------------------------------------------

# PART VII --- NON-FUNCTIONAL REQUIREMENTS

## 18. Accessibility and usability

-   Responsive layout for mobile, tablet, and desktop.
-   Keyboard-accessible navigation and controls.
-   Visible focus states.
-   Proper labels for inputs.
-   Useful validation messages.
-   Sufficient color contrast, including in all three themes.
-   Do not communicate status using color alone.
-   Respect reduced-motion preferences.
-   Provide a way to use the game without relying on hover.
-   Make the dress-up interface touch-friendly.
-   Keep text readable over decorative backgrounds.
-   Ensure theme changes do not make the site unusable.
-   Provide meaningful alt text for informative images; decorative
    imagery should be appropriately hidden from assistive technology.

## 19. Performance and reliability

-   Fast initial page load.
-   Avoid large unnecessary JavaScript bundles.
-   Lazy-load the dress-up game and noncritical media.
-   Optimize and compress image assets.
-   Provide useful loading, empty, and error states.
-   Do not lose questionnaire progress if the user navigates away
    unexpectedly.
-   Handle Stripe webhook retries safely.
-   Ensure a failed email delivery does not erase or invalidate a paid
    order.
-   Make the order record the source of truth for purchase status.

## 20. Browser support

Support current versions of major desktop and mobile browsers. Test at
minimum: - Chrome - Safari - Firefox - Edge - iOS Safari - Android
Chrome

The dress-up game should be tested on touchscreens and smaller viewport
sizes, not just desktop.

------------------------------------------------------------------------

# PART VIII --- MVP SCOPE AND ROADMAP

## 21. MVP definition

The MVP is the smallest complete version that can present the brand, let
visitors explore the free features, sell physical bundles, collect
personalization information, and let the owner fulfill orders safely.

### 21.1 MVP must include

**Brand and storefront** - Responsive homepage with three-doll hero. -
Three theme styles and working theme switcher. - Three bundle
aesthetics. - Mini, Small, and Medium tiers with shared pricing. - Clear
product descriptions and sample-photo disclaimers. - About, FAQ,
Contact, Privacy, Terms, and Shipping/Returns pages.

**Free discovery** - Public free style quiz. - Result display with
mixed-style support. - Links from results to relevant bundle pages. -
Free dress-up game with one doll and all three closets.

**Purchase and personalization** - Stripe checkout. - Verified payment
webhook. - Order record and confirmation. - Post-purchase questionnaire
with shared and aesthetic-specific questions. - Secure return path for
incomplete questionnaires. - Order-linked questionnaire status.

**Customer features** - Email-based profile/access mechanism. - Save and
retrieve multiple dolls. - Save quiz results where appropriate. -
Separate optional marketing consent.

**Owner operations** - Private admin access. - Order list and order
detail. - Questionnaire review. - Payment and fulfillment status. -
Internal notes or a similarly simple follow-up mechanism.

**Quality** - Responsive/mobile usability. - Basic accessibility. -
Security safeguards. - Error and loading states. - Deployment and
environment documentation.

### 21.2 Not required for MVP

-   Customer photo gallery.
-   Customer photo upload and public publishing.
-   Customer wardrobe photo-to-game conversion.
-   AI features running on the website.
-   Complex inventory tracking.
-   Multi-staff admin roles.
-   Automated sourcing or supplier integrations.
-   Social network features.
-   Public user profiles.
-   Chat or messaging.
-   Native mobile app.
-   Subscription/membership model.
-   Digital downloads or digital products.
-   Paid access to the quiz or game.

------------------------------------------------------------------------

## 22. Recommended implementation phases

Build in vertical slices and keep the project runnable after each phase.
Do not generate the entire application in one unreviewed code dump.

### Phase 0 --- Project foundation

Deliverables: - Repository and application scaffold. - Build/development
scripts. - Environment variable documentation. - Routing and base
layouts. - Design tokens and theme architecture. - Shared components. -
Deployment preview.

Acceptance: - App installs and builds cleanly. - All routes render
placeholders. - Theme selection changes the visual theme without losing
page state. - No secrets committed to source control.

### Phase 1 --- Brand and storefront shell

Deliverables: - Homepage. - Navigation and footer. - Three theme
styles. - Shop overview. - Three aesthetic product pages. - Tier
selector and product details. - About, FAQ, Contact, and policy page
shells.

Acceptance: - Visitors can understand what is being sold. - Each
aesthetic has the same three tiers and prices. - The sample-photo and
one-of-a-kind disclaimers are visible. - Theme switching does not change
product selection. - Layout works on mobile and desktop.

### Phase 2 --- Public free quiz

Deliverables: - Question data model. - Quiz UI. - Scoring engine. -
Results UI. - Bundle recommendations/links.

Acceptance: - Quiz is free and accessible without purchase. - Mixed
style results are possible. - Scoring is testable independently from the
UI. - Results do not claim to define the visitor. - Results link to the
correct bundle pages.

### Phase 3 --- Dress-up game foundation

Deliverables: - Doll base and canvas. - Coordinate/anchor and layer
system. - Item catalog. - Category browsing. - Apply/remove/reset item
behavior. - Free-play closet across all aesthetics. -
Responsive/touch-friendly UI.

Acceptance: - One doll can be dressed using separate layered assets. -
Items align consistently. - Users can mix aesthetics. - The game is
usable on desktop and mobile. - No website AI or customer photo
conversion exists.

### Phase 4 --- Store, Stripe, and order records

Deliverables: - Database schema/migrations. - Server-side checkout
creation. - Stripe integration. - Webhook verification and
idempotency. - Order confirmation. - Basic order record.

Acceptance: - Browser cannot set an order to paid. - Verified webhook
updates the payment status. - Duplicate webhook deliveries do not
duplicate orders. - Failed/canceled checkout does not create a paid
order. - Historical price is stored on the order.

### Phase 5 --- Post-purchase questionnaire

Deliverables: - Shared questionnaire. - Three aesthetic-specific
question sets. - Autosave or explicit save/resume. - Secure order
lookup. - Completion status. - Customer return page.

Acceptance: - Questionnaire is tied to the correct order. - Bottom size
is free text. - Favorite colors allow multiple choices. - No-go field
accepts free text. - Masculine/feminine preference allows a mix. -
Customer can return securely and finish later. - Owner can distinguish
incomplete and completed responses.

### Phase 6 --- Customer profiles and saved dolls

Deliverables: - Passwordless email access. - Customer profile model. -
Save/load multiple doll configurations. - Associate quiz results with
profile where appropriate. - Optional marketing opt-in.

Acceptance: - Visitors can play without an account. - Saving requires
email verification. - Users can save more than one doll. - Saved doll
data is private to its owner. - Marketing consent is separate and
recorded.

### Phase 7 --- Owner admin

Deliverables: - Secure admin sign-in. - Order list/search/filter. -
Order detail. - Questionnaire view. - Fulfillment status updates. -
Internal notes.

Acceptance: - Only authorized owner can access admin. - Owner can find
incomplete questionnaires. - Owner can view all details needed to curate
and ship. - Status changes persist and are auditable enough for a solo
business.

### Phase 8 --- QA, launch readiness, and launch

Deliverables: - End-to-end test pass. - Mobile and browser testing. -
Security review. - Policy review. - Stripe live-mode setup. - Domain and
deployment setup. - Backup/export procedure. - Owner operating guide.

Acceptance: - Test purchase works end-to-end in Stripe test mode. - Live
payment setup is verified before public launch. - Questionnaire, order,
and admin workflows work. - Customer-facing policies are approved. - The
owner knows how to process an order and recover from common failures.

### Phase 9 --- Future customer fashion gallery

Only begin after MVP is stable and a consent/moderation process is
defined.

Potential functionality: - Customer submits a photo of themselves
wearing an outfit or bundle item. - Owner reviews and approves before
public display. - Approved submissions appear in an editorial
magazine-style gallery. - Customer can request removal. - No automatic
public posting. - No assumption that a submitted image can be reused in
ads or other contexts without separate permission.

------------------------------------------------------------------------

# PART IX --- TESTING AND ACCEPTANCE

## 23. Essential test scenarios

### 23.1 Themes and navigation

-   Switching among Y2K, Alternative, and Fairycore themes updates
    visual styling.
-   Switching themes does not change selected bundle or lose form
    progress.
-   Main hero and compact logo remain the same.
-   Navigation works at mobile and desktop sizes.
-   All pages remain readable in all themes.

### 23.2 Public quiz

-   Visitor can start and finish without email or purchase.
-   Quiz supports mixed results.
-   Scoring produces expected outputs for known test answer sets.
-   Result links to the correct product pages.
-   Quiz can be retaken.
-   Question content can be changed without rewriting scoring/rendering
    code.

### 23.3 Dress-up game

-   User can change skin tone and hair.
-   User can apply/remove clothing and accessories.
-   Layer order is correct.
-   Items align to the doll.
-   All three aesthetics can be mixed.
-   Free-play and post-purchase closet access differ as intended.
-   Game works with touch input.
-   Saving requires email verification.
-   Multiple saved dolls can be retrieved.
-   No customer photo conversion workflow is present.

### 23.4 Store and Stripe

-   All three aesthetics offer Mini, Small, Medium.
-   Each tier has the same price across aesthetics.
-   Price is validated server-side.
-   Checkout cancellation is handled.
-   Webhook signature is validated.
-   Duplicate webhook events are safe.
-   Paid order is created exactly once.
-   Order stores its own price snapshot.
-   Customer reaches the questionnaire after payment.

### 23.5 Questionnaire

-   Each aesthetic displays the correct substyle questions.
-   Shared sizing and preference questions appear.
-   Bottom size is free text.
-   Multiple favorite colors can be selected.
-   No-go text is saved safely.
-   Mixed masculine/feminine preference is possible.
-   Partial responses save correctly.
-   Secure return flow works.
-   One customer cannot retrieve another customer's questionnaire.

### 23.6 Admin

-   Unauthorized visitors cannot access admin data.
-   Owner can filter orders.
-   Owner can open an order and read the questionnaire.
-   Owner can update fulfillment status.
-   Internal notes are private.
-   Payment status cannot be changed through an ordinary client request.

### 23.7 Privacy and reliability

-   Marketing opt-in is separate and optional.
-   Customer data is not exposed in public URLs or analytics.
-   Email failure does not erase an order.
-   A user can request help if they lose access to their email link.
-   Form validation and error messages are clear.
-   No secrets are exposed in source or frontend bundles.

------------------------------------------------------------------------

# PART X --- OPEN DECISIONS AND OWNER REVIEW

These items should be resolved before the related feature is finalized.
They are not reasons to delay building unrelated foundations.

## 24. Business and checkout decisions

1.  **Pricing confirmation:** The stated Mini \$75, Small \$95, Medium
    \$175 structure is the working catalog. Confirm before launch that
    prices remain current.
2.  **Shipping:** Confirm whether free shipping still applies to all
    tiers and identify supported shipping regions.
3.  **Returns/exchanges:** Approve final customer-facing policy after
    legal review.
4.  **Taxes:** Determine the appropriate sales-tax configuration for the
    business and shipping destinations.
5.  **Shipping workflow:** Decide whether shipping labels/tracking are
    handled manually or through a service.
6.  **Order emails:** Confirm which transactional emails are required:
    order confirmation, questionnaire reminder, shipped notification,
    and so on.

## 25. Questionnaire decisions

1.  Confirm exact top-size choices and whether customers can choose
    "other."
2.  Confirm the favorite-color list.
3.  Confirm the scale/labels for the masculine-to-feminine slider.
4.  Confirm whether a submitted questionnaire can be edited.
5.  Confirm when the questionnaire becomes locked for fulfillment.
6.  Confirm how long customers have to complete it.
7.  Confirm whether reminders are sent and how many.
8.  Confirm exact customer-facing wording for the free-size/XL fallback.

## 26. Customer identity and email decisions

1.  Choose email magic link or one-time code.
2.  Choose email delivery provider after comparing free limits and
    reliability.
3.  Decide whether customers can use a different email from checkout for
    saved dolls.
4.  Decide whether saved dolls can be attached to a paid order.
5.  Confirm whether the owner wants a mailing list integration.
6.  Keep marketing consent optional and separate from functional account
    access.

## 27. Game decisions

1.  Confirm final doll base proportions and pose.
2.  Confirm exact initial game item categories and counts.
3.  Confirm which extra items are unlocked after purchase.
4.  Confirm whether post-purchase items are unlocked by any paid order
    or only by the purchased aesthetic.
5.  Confirm whether customers can name saved dolls.
6.  Confirm whether the owner wants to view a customer's saved doll in
    the admin order screen.

## 28. Quiz decisions

1.  Approve the proposed question set and scoring model after it is
    drafted.
2.  Decide whether results show percentages, named style blends, or
    descriptive labels.
3.  Decide whether anonymous quiz results persist only in the browser or
    can be emailed/saved.
4.  Confirm whether the public quiz result can be attached to an order.

## 29. Future gallery decisions

1.  Whether customers can submit photos.
2.  Whether submissions are limited to verified purchasers.
3.  Consent and age-appropriate permission workflow.
4.  Moderation and removal process.
5.  Whether customer names or social handles are displayed.
6.  Whether photos may be reused in marketing (requires separate
    permission).

------------------------------------------------------------------------

# PART XI --- INSTRUCTIONS FOR CODING ASSISTANTS

## 30. How to work from this blueprint

This document is the product source of truth. The Asset Library Brief is
the visual asset source of truth.

A coding assistant should:

1.  Read this entire blueprint before proposing architecture or writing
    code.
2.  Read the companion Asset Library Brief.
3.  Inspect the actual repository and existing files before editing.
4.  Identify what already exists; do not recreate working features
    unnecessarily.
5.  Present a short implementation plan for the next phase.
6.  Build in small, testable phases.
7.  Keep the app buildable after each phase.
8.  Run the build and relevant tests after changes.
9.  Report files changed, decisions made, commands run, and remaining
    issues.
10. Keep a concise implementation status/handoff document updated.

### 30.1 Do not do these things

-   Do not treat the free quiz as a paid product.
-   Do not add digital products or digital downloads.
-   Do not add subscription fees or memberships.
-   Do not add customer wardrobe-photo conversion.
-   Do not add AI image generation or image processing to the website.
-   Do not turn the site into a generic minimal ecommerce template.
-   Do not remove the three distinct visual themes.
-   Do not make the theme switcher alter product/order selection.
-   Do not force users into one rigid aesthetic.
-   Do not invent inventory promises based on sample listing photos.
-   Do not invent return, shipping, tax, or delivery policies.
-   Do not create traditional username/password accounts unless
    approved.
-   Do not enroll people in marketing merely because they save a doll.
-   Do not expose customer data through public order-number lookup.
-   Do not trust client-side payment status.
-   Do not build the future customer gallery before privacy, consent,
    and moderation are addressed.
-   Do not add paid services without explaining the cost and why they
    are necessary.

### 30.2 Implementation status tracking

Maintain a file such as `IMPLEMENTATION_STATUS.md` containing:

-   Current phase.
-   Completed requirements.
-   In-progress requirements.
-   Known bugs.
-   Technical decisions and rationale.
-   Environment variables required (names only; never secret values).
-   Database migrations completed.
-   Test/build status.
-   Next three concrete tasks.
-   Any owner decisions needed.

### 30.3 Change control

If a requirement appears contradictory: 1. Prefer the most recent
explicit owner instruction. 2. Check whether the requirement is marked
confirmed, recommended, open, future, or out of scope. 3. Do not
silently reinterpret a business rule. 4. Ask one focused question if the
conflict materially affects the build. 5. Record approved changes in
this blueprint and the implementation status file.

------------------------------------------------------------------------

# APPENDIX A --- KEY DECISIONS AT A GLANCE

  --------------------------------------------------------------------------
  Area                                Current decision
  ----------------------------------- --------------------------------------
  Business                            Sell physical custom-curated fashion
                                      bundles

  Paid products                       Y2K, Fairycore, Alternative style
                                      bundles

  Bundle tiers                        Mini, Small, Medium

  Working prices                      \$75, \$95, \$175 respectively

  Tier contents                       2 + 1 accessory; 3 + 1 accessory; 5 +
                                      1 accessory

  Pricing consistency                 Same tiers/prices for all three
                                      aesthetics

  Quiz                                Free public style-discovery feature

  Dress-up game                       Free browser-based game

  Payments                            Stripe

  Product sourcing                    Thrift/vintage, occasional new items,
                                      owner's Florida alternative store

  Product photos                      Examples/inspiration, not guaranteed
                                      exact items

  Personalization                     Separate post-purchase questionnaire
                                      per aesthetic

  Bottom size                         Free-text entry

  Style blends                        Supported; no rigid one-style-only
                                      model

  Customer accounts                   No traditional username/password
                                      accounts

  Customer identity                   Email-based profile/access

  Saved dolls                         Email required; multiple/unlimited
                                      saved dolls

  Marketing                           Must be optional and separate from
                                      saving

  Game                                One 2D doll, skin
                                      tone/hair/clothing/shoes/accessories

  Game closets                        Three aesthetics, mix-and-match

  Post-purchase game                  Purchased aesthetic is primary; other
                                      closets remain accessible

  Game asset production               Owner photographs clothing and uses AI
                                      outside the website to create assets

  Website AI                          Not required

  Customer photo-to-game conversion   Explicitly out of scope

  Hosting preference                  Cloudflare free tier where practical

  Admin                               Small private order-management
                                      interface recommended

  Customer gallery                    Future feature, not MVP
  --------------------------------------------------------------------------

# APPENDIX B --- IMPORTANT PRODUCT LANGUAGE

Use consistent language throughout the site:

-   **Style bundle** --- the physical product.
-   **Style quiz** --- the free public discovery experience.
-   **Dress-up game** --- the free interactive doll experience.
-   **Personalization questionnaire** --- the order-linked questionnaire
    completed after purchase.
-   **Aesthetic** --- Y2K, Fairycore, or Alternative.
-   **Substyle** --- a more specific influence within an aesthetic.

Avoid calling the quiz a product, paid service, digital bundle, or
purchase. Avoid implying that the dress-up game produces or guarantees
the actual clothing contents.

------------------------------------------------------------------------

**End of Master Project Blueprint**
