/* Made-up estimate jobs for the estimate helper example.
   The proposal drafts were written ahead of time by an AI model (Claude) from the
   notes below and saved here. Nothing is generated live. Drafts never contain prices:
   a person types every price. */
(function (root) {
  const JOBS = [
    {
      id: 'EST-01',
      title: 'Four EV chargers at an office',
      customer: 'Pine Ridge Insurance (made-up)',
      place: 'Orlando',
      kind: 'Commercial',
      visit: 'Site visit December 17',
      source: { label: 'Came in through the inbox (C26)', href: 'dashboard.html?case=C26' },
      notes: [
        'Site visit 12/17. One-story office, parking lot on the east side.',
        'Wants 4 Level 2 chargers on 2 pedestals, between spaces 12–15.',
        'Main service 400A, 208V 3-phase.',
        'Back-room panel = the one they called about. Did NOT open it. Passed to on-call.',
        'Run from electrical room to lot about 140 ft. Roughly 60 ft is under asphalt. Bore or saw cut?',
        'Chargers: customer buying them? Not sure. They want networked (app / billing).',
        'Need load calc. Permit: City of Orlando.',
        'Timing: next month.'
      ],
      flags: [
        { level: 'safety', text: 'The first message said the back-room panel was crackling and hot. The inbox sent that to a person as an emergency. Don’t send this quote until a qualified person has checked that panel and written down what they found.' },
        { level: 'ask', text: 'Who buys the chargers, the customer or us? The notes say “not sure.”' },
        { level: 'ask', text: 'Boring under the asphalt or cutting it? The notes leave this open, and it can change the price a lot.' },
        { level: 'check', text: 'The load calculation isn’t done yet. The draft says the final price depends on it.' },
        { level: 'check', text: 'Networked chargers may need a data line or a good cell signal in the parking lot.' }
      ],
      draft: [
        'Proposal: Four Level 2 EV chargers',
        'For: Pine Ridge Insurance, Orlando',
        'Prepared by: Sam, estimator',
        '',
        'What we’ll do',
        '• Install four Level 2 EV chargers on two pedestals between parking spaces 12 and 15.',
        '• Run new circuits from the main electrical room to the parking lot, about 140 feet.',
        '• Cross the asphalt section by [boring / saw cutting — to confirm].',
        '• Set up the chargers so they connect to the network for the app and billing.',
        '• Test each charger and show your staff how they work.',
        '',
        'Included',
        '• Permit and inspection with the City of Orlando.',
        '• Wire, conduit, breakers, and pedestals.',
        '• Patching the trench or cut to match the surface around it.',
        '',
        'Not included',
        '• The chargers themselves, unless we agree in writing that we supply them.',
        '• Any repair to the back-room panel. That is a separate visit.',
        '• Parking lot striping or signs.',
        '',
        'Things this price depends on',
        '• A load calculation showing the existing 400-amp service can carry the chargers.',
        '• Normal digging conditions under the asphalt.',
        '',
        'Questions before we finish this proposal',
        '1. Will you buy the chargers, or would you like us to supply them?',
        '2. Is a data line available in the lot, or should the chargers use cell service?',
        '3. Are there days or hours when the parking lot can’t be blocked?'
      ],
      lines: [
        { id: 'labor', label: 'Labor' },
        { id: 'material', label: 'Wire, conduit, breakers, and pedestals' },
        { id: 'site', label: 'Boring or saw cutting, and patching' },
        { id: 'permit', label: 'Permit and inspection' },
        { id: 'chargers', label: 'Chargers (type 0 if the customer buys them)' }
      ]
    },
    {
      id: 'EST-02',
      title: 'Office build-out, power and data',
      customer: 'Suite 210 tenant (made-up)',
      place: 'Tampa',
      kind: 'Commercial',
      visit: 'Site visit December 12',
      source: { label: 'Came in through the inbox (C01)', href: 'dashboard.html?case=C01' },
      notes: [
        'Walked suite 210 on 12/12 with the tenant’s rep. About 4,200 sq ft, 2nd floor.',
        'Landlord shell: open ceiling, no lights yet. Floor plan rev B, dated 12/2.',
        'Lights: about 48 LED 2x4 flat panels, plus 6 exit / emergency lights. Sensors? Check code.',
        'Power: about 32 regular outlets. 6 dedicated: copier, break room x2, server closet x2, 1 spare.',
        'Data: 24 Cat6 drops back to the closet. Who does the rack, patch panel, Wi-Fi? Ask.',
        'New 225A sub-panel off the landlord’s main? Confirm with the landlord’s engineer.',
        'Fire alarm: not discussed!!',
        'Wants it done before the end of March.'
      ],
      flags: [
        { level: 'ask', text: 'Fire alarm wasn’t discussed. New walls often mean moving or adding fire alarm devices. Ask whether that is part of this job or the landlord’s.' },
        { level: 'ask', text: 'Who supplies the data rack, patch panel, and Wi-Fi? The notes say “ask.”' },
        { level: 'check', text: 'The floor plan is revision B from December 2. Make sure it is still the latest before pricing.' },
        { level: 'check', text: 'Light sensors may be required by code. The notes have a question mark.' },
        { level: 'check', text: 'The new sub-panel depends on the landlord’s engineer. The draft lists it as something to confirm.' }
      ],
      draft: [
        'Proposal: Suite 210 build-out, power, lighting, and data',
        'For: Suite 210 tenant, Tampa',
        'Prepared by: Sam, estimator · Based on floor plan revision B, December 2',
        '',
        'What we’ll do',
        '• Install about 48 LED flat-panel lights and 6 exit and emergency lights.',
        '• Install about 32 regular outlets and 6 dedicated circuits: copier, break room (2), server closet (2), and 1 spare.',
        '• Install light switches by room, with sensors where code requires them.',
        '• Run 24 Cat6 data cables to the server closet, labeled and tested.',
        '• Install a new 225-amp sub-panel fed from the building’s main service, once the landlord’s engineer approves.',
        '',
        'Included',
        '• Permit and inspection.',
        '• All wire, boxes, devices, and light fixtures listed above.',
        '• A test report for every data cable.',
        '',
        'Not included',
        '• Fire alarm work, unless we agree to add it.',
        '• Data rack, patch panel, and Wi-Fi equipment, unless we agree to add them.',
        '• Patching and painting walls.',
        '',
        'Things this price depends on',
        '• Floor plan revision B is the final layout.',
        '• The landlord approves the sub-panel location and feed.',
        '• Work during normal business hours.',
        '',
        'Questions before we finish this proposal',
        '1. Does the work include any fire alarm changes, or is that the landlord’s?',
        '2. Who will supply the data rack, patch panel, and Wi-Fi?',
        '3. Is revision B still the latest floor plan?'
      ],
      lines: [
        { id: 'labor', label: 'Labor' },
        { id: 'fixtures', label: 'Light fixtures' },
        { id: 'material', label: 'Wire, boxes, and devices' },
        { id: 'data', label: 'Data cabling and testing' },
        { id: 'panel', label: 'Sub-panel and feed' },
        { id: 'permit', label: 'Permit and inspection' }
      ]
    },
    {
      id: 'EST-03',
      title: 'Bid: medical office fit-out',
      customer: 'Bayline Builders, general contractor (made-up)',
      place: 'Lakeland',
      kind: 'Bid for a contractor',
      visit: 'Bid due January 15, 2 p.m.',
      source: { label: 'Came in through the inbox (E1)', href: 'dashboard.html?case=E1' },
      notes: [
        'Bayline bid. 6,000 sq ft medical office, Lakeland. Due Jan 15, 2 pm, by email.',
        'Sheets E0.1–E4.2. Specs Div 26 / 27 / 28. Addendum 1 received (light fixture change).',
        'Our scope per the invite: electrical + low voltage.',
        'Nurse call: spec says “by others”? But it shows on E3.1. Conflict.',
        'Fire alarm: spec says we furnish and install. Must work with the building’s existing system.',
        '12 exam rooms. Hospital-grade outlets at the exam tables per spec.',
        'Generator: not on the plans.',
        'Walkthrough Dec 22, 9 am.'
      ],
      flags: [
        { level: 'ask', text: 'Nurse call: the specs say “by others,” but sheet E3.1 shows it. Ask the general contractor before the bid, and say in the bid which way you priced it.' },
        { level: 'check', text: 'Addendum 1 changed the light fixtures. Make sure the price uses the new fixtures, and list the addendum in the bid.' },
        { level: 'check', text: 'Check the bid instructions for the last day to send questions. It is often earlier than the due date.' },
        { level: 'check', text: 'The fire alarm must work with the building’s existing system. Confirm the system before pricing.' }
      ],
      draft: [
        'Bid proposal: Medical office fit-out, Lakeland',
        'To: Bayline Builders',
        'From: System Solutions Pros · Prepared by Sam, estimator',
        '',
        'Scope',
        'Electrical and low-voltage work for the 6,000 sq ft medical office fit-out, per sheets E0.1 through E4.2 and specification divisions 26, 27, and 28.',
        '',
        'Addenda',
        'We received and included Addendum 1.',
        '',
        'Included',
        '• Power, lighting, and controls, using the fixtures as revised in Addendum 1.',
        '• Hospital-grade outlets at the exam tables in all 12 exam rooms, per the specification.',
        '• Data cabling per division 27.',
        '• Fire alarm devices and wiring, compatible with the building’s existing system, per division 28.',
        '• Permit and inspection for our work.',
        '',
        'Not included',
        '• Nurse call [included / not included — waiting on the answer to our question].',
        '• Generator or emergency power work, which is not shown on the plans.',
        '• Patching, painting, and ceiling work by other trades.',
        '',
        'Clarifications',
        '• We priced the drawings and specifications as issued, including Addendum 1.',
        '• Work during normal business hours.',
        '',
        'Questions sent to the general contractor',
        '1. Nurse call is listed as “by others” in the specs but appears on sheet E3.1. Which is correct?',
        '2. Please confirm the make and model of the building’s existing fire alarm system.'
      ],
      lines: [
        { id: 'electrical', label: 'Electrical' },
        { id: 'fixtures', label: 'Light fixtures (Addendum 1)' },
        { id: 'data', label: 'Low voltage and data' },
        { id: 'fire', label: 'Fire alarm' },
        { id: 'permit', label: 'Permit and inspection' }
      ]
    },
    {
      id: 'EST-04',
      title: '200-amp panel upgrade at a house',
      customer: 'Chris P. (made-up)',
      place: 'Riverview',
      kind: 'Home',
      visit: 'Site visit December 9',
      source: { label: 'Came in by phone call' },
      after: { label: 'When Chris said yes, the reply arrived in the inbox (E2)', href: 'dashboard.html?case=E2' },
      notes: [
        'Chris P., Riverview. House built 1986. Called 12/9.',
        'Existing 125A panel, older brand with a poor reputation. Wants 200A.',
        'Meter base too? Power company will need to disconnect and reconnect.',
        'Panel on the outside wall by the garage. About 24 circuits.',
        'Saw some aluminum branch wiring at the panel. Not sure how much.',
        'Wants a hot tub later (50A). Leave room.',
        'Permit: Hillsborough County.'
      ],
      flags: [
        { level: 'check', text: 'The notes mention some aluminum wiring. Decide whether the price covers dealing with it or only notes it for the customer.' },
        { level: 'ask', text: 'Is the meter base being replaced too? The notes have a question mark.' },
        { level: 'check', text: 'The power company has to schedule the disconnect. The customer will be without power for part of a day, so the draft says so.' },
        { level: 'check', text: 'Hot tub later: the draft leaves room in the new panel but does not include the hot tub circuit.' }
      ],
      draft: [
        'Proposal: 200-amp electrical panel upgrade',
        'For: Chris P., Riverview',
        'Prepared by: Sam, estimator',
        '',
        'What we’ll do',
        '• Replace the existing 125-amp panel with a new 200-amp panel in the same spot on the outside wall.',
        '• Move all of the existing circuits (about 24) to the new panel, with new breakers.',
        '• [Replace / keep] the meter base — to confirm.',
        '• Leave space in the new panel for a future hot tub circuit.',
        '• Coordinate the disconnect and reconnect with the power company.',
        '',
        'Included',
        '• Permit and inspection with Hillsborough County.',
        '• The new panel, breakers, and grounding.',
        '',
        'Not included',
        '• The hot tub circuit. We would be glad to price it when you are ready.',
        '• Replacing aluminum wiring in the house. We will point out what we find.',
        '• Patching or painting around the panel.',
        '',
        'Good to know',
        '• Your power will be off for part of one day while we switch over. We will agree the day with you ahead of time.',
        '',
        'Questions before we finish this proposal',
        '1. Would you like us to include replacing the meter base?',
        '2. Do you have a rough idea of when you might add the hot tub?'
      ],
      lines: [
        { id: 'labor', label: 'Labor' },
        { id: 'material', label: 'Panel, breakers, and grounding' },
        { id: 'meter', label: 'Meter base (type 0 if not included)' },
        { id: 'permit', label: 'Permit and inspection' }
      ]
    }
  ];

  const api = { JOBS };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ESTIMATE_JOBS = JOBS;
})(typeof window !== 'undefined' ? window : globalThis);
