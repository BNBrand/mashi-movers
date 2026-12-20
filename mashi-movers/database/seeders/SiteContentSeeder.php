<?php

namespace Database\Seeders;

use App\Models\Faq;
use App\Models\GalleryItem;
use App\Models\Review;
use App\Models\ServiceItem;
use Illuminate\Database\Seeder;

/**
 * Starter content for the public site. Safe to run again: it only adds what is missing.
 * After this, the admin dashboard (Phase 8) edits all of it.
 */
class SiteContentSeeder extends Seeder
{
    public function run(): void
    {
        $data = json_decode(<<<'JSON'
{
 "services": [
  {
   "slug": "local-moves",
   "name": "Local moves",
   "icon": "truck",
   "move_type": "Local move",
   "image_path": "/images/photos/crew-loading-truck-ramp.webp",
   "short": "Homes, apartments and offices around Baltimore, Windsor Mill, Columbia and Annapolis.",
   "description": "Residential and commercial moves close to home. Tell us what is moving and where, and we price it as a flat rate in writing.",
   "includes": [
    "Loading and unloading",
    "Wrapping of furniture",
    "Disassembly and assembly where needed",
    "Itemized flat-rate quote in writing"
   ]
  },
  {
   "slug": "long-distance",
   "name": "Long-distance moves",
   "icon": "route",
   "move_type": "Long-distance move",
   "image_path": "/images/photos/two-moving-trucks-parked.webp",
   "short": "Interstate moves to Washington D.C., Philadelphia and New York.",
   "description": "We run interstate routes from Maryland to D.C., Philadelphia and New York. Send the addresses and we quote the trip.",
   "includes": [
    "Interstate routes from Baltimore",
    "Packing and wrapping",
    "Written, itemized quote",
    "Call or text any time with questions"
   ]
  },
  {
   "slug": "express",
   "name": "Same-day and express moves",
   "icon": "zap",
   "move_type": "Local move",
   "image_path": "/images/photos/branded-pickup-door-sign.webp",
   "short": "Need it done today? Mark your request urgent and we see it first.",
   "description": "Short notice happens. Mark your request as same-day, then call or text us and we tell you straight away what we can do.",
   "includes": [
    "Urgent requests flagged on our side",
    "Call or text, Monday to Saturday",
    "Local and long-distance"
   ]
  },
  {
   "slug": "packing",
   "name": "Packing and wrapping",
   "icon": "package",
   "move_type": "Packing only",
   "image_path": "/images/photos/truck-packed-with-boxes.webp",
   "short": "Your things boxed, wrapped and loaded so they arrive in one piece.",
   "description": "We pack and wrap, then load the truck floor to ceiling so nothing shifts on the road.",
   "includes": [
    "Boxing of household items",
    "Stretch-wrap and protection for furniture",
    "Careful loading and stacking"
   ]
  },
  {
   "slug": "assembly",
   "name": "Furniture assembly",
   "icon": "hammer",
   "move_type": "Furniture assembly",
   "image_path": "/images/photos/crew-assembling-canopy-bed.webp",
   "short": "Beds, dressers and cabinets taken apart and rebuilt at the new place.",
   "description": "We take furniture apart so it travels safely and put it back together at the other end. We also assemble new flat-pack furniture.",
   "includes": [
    "Beds, dressers, cabinets and drawer units",
    "Flat-pack furniture assembly",
    "Tools brought by the crew"
   ]
  },
  {
   "slug": "hot-tubs",
   "name": "Hot tubs and heavy items",
   "icon": "bath",
   "move_type": "Hot tub or heavy item",
   "image_path": "/images/photos/hot-tub-wrapped-for-moving.webp",
   "short": "Hot tubs, pianos and other awkward loads, wrapped and strapped down.",
   "description": "Heavy and awkward items need the right crew and equipment. We wrap, lift, strap down and deliver.",
   "includes": [
    "Hot tub moving and removal",
    "Upright pianos",
    "Protective wrapping and strapping"
   ]
  },
  {
   "slug": "tv-mounting",
   "name": "TV mounting and handyman",
   "icon": "tv",
   "move_type": "TV mounting",
   "image_path": "/images/photos/tv-and-fireplace-unit-set-up.webp",
   "short": "Wall mounts and small fix-it jobs while the crew is already there.",
   "description": "Get your TV on the wall the same day you move in. Our truck lettering also lists handyman services, so ask about small jobs.",
   "includes": [
    "TV wall mounting",
    "Small handyman jobs",
    "TV and unit set-up after a move"
   ]
  },
  {
   "slug": "junk-removal",
   "name": "Junk removal and cleanouts",
   "icon": "trash",
   "move_type": "Junk removal",
   "image_path": "/images/photos/bagged-trash-pickup-load.webp",
   "short": "Trash, yard debris and full cleanouts hauled away.",
   "description": "Clearing out a house, garage or yard? We load it and haul it away.",
   "includes": [
    "Household trash and bulk items",
    "Yard debris and branches",
    "Full cleanouts"
   ]
  }
 ],
 "faqs": [
  {
   "question": "How much will my move cost?",
   "answer": "We charge a flat rate. Send us the details and we price your job by hand. The quote is free and written down, with the truck, crew and any extras listed."
  },
  {
   "question": "What if the load changes on moving day?",
   "answer": "Tell the crew before loading. Any change to the price is written on your quote and agreed with you before work starts."
  },
  {
   "question": "Can you move something the same day?",
   "answer": "Often yes. Mark your request as same-day, then call or text 443-522-8937 and we will tell you what we can do."
  },
  {
   "question": "What about damage and insurance?",
   "answer": "Ask for our coverage and damage-claim terms in writing before you book. [Owner: add your policy here in the dashboard.]"
  },
  {
   "question": "What is your cancellation policy?",
   "answer": "[Owner: add your cancellation terms here in the dashboard.] Until then, ask when you book and get the terms in writing."
  },
  {
   "question": "What can’t you move?",
   "answer": "[Owner: add your list of items you cannot move here in the dashboard.] If you are unsure about an item, ask us before moving day."
  }
 ],
 "reviews": [
  {
   "author": "Customer name",
   "place": "Baltimore",
   "body": "The crew showed up on time and told me what they were doing at every step. Nothing was scratched."
  },
  {
   "author": "Customer name",
   "place": "Columbia",
   "body": "They took my bed and dresser apart and rebuilt both at the new place. Fast and careful."
  },
  {
   "author": "Customer name",
   "place": "Windsor Mill",
   "body": "I called in the morning and they moved me that afternoon. Easy to reach and quick to answer."
  }
 ],
 "gallery": [
  {
   "path": "/images/photos/crew-and-hot-tub-on-lift.webp",
   "category": "Hot tubs and heavy",
   "alt": "Crew preparing to lift a wrapped hot tub onto a truck"
  },
  {
   "path": "/images/photos/crew-securing-wrapped-hot-tub.webp",
   "category": "Hot tubs and heavy",
   "alt": "Crew member securing a wrapped hot tub with straps"
  },
  {
   "path": "/images/photos/hot-tub-wrapped-for-moving.webp",
   "category": "Hot tubs and heavy",
   "alt": "Hot tub wrapped in a protective cover"
  },
  {
   "path": "/images/photos/hot-tub-loaded-in-truck.webp",
   "category": "Hot tubs and heavy",
   "alt": "Hot tub secured inside a moving truck"
  },
  {
   "path": "/images/photos/hot-tub-prepared-for-removal.webp",
   "category": "Hot tubs and heavy",
   "alt": "Hot tub being prepared for removal from a backyard"
  },
  {
   "path": "/images/photos/upright-piano-ready-to-move.webp",
   "category": "Hot tubs and heavy",
   "alt": "Upright piano ready to be moved"
  },
  {
   "path": "/images/photos/crew-loading-truck-ramp.webp",
   "category": "Moving",
   "alt": "Mover loading boxes into a truck up a ramp"
  },
  {
   "path": "/images/photos/crew-carrying-wrapped-furniture.webp",
   "category": "Moving",
   "alt": "Mover carrying a box past stretch-wrapped furniture"
  },
  {
   "path": "/images/photos/truck-packed-with-boxes.webp",
   "category": "Moving",
   "alt": "Moving truck packed floor to ceiling with boxes"
  },
  {
   "path": "/images/photos/boxes-packed-in-truck.webp",
   "category": "Moving",
   "alt": "Moving boxes packed neatly inside a truck"
  },
  {
   "path": "/images/photos/boxes-stacked-in-truck.webp",
   "category": "Moving",
   "alt": "Rows of medium moving boxes stacked in a truck"
  },
  {
   "path": "/images/photos/blue-bins-packed-in-truck.webp",
   "category": "Moving",
   "alt": "Stacked blue bins loaded in a moving truck"
  },
  {
   "path": "/images/photos/pickup-rear-with-wrapped-furniture.webp",
   "category": "Moving",
   "alt": "Pickup loaded with wrapped furniture and boxes"
  },
  {
   "path": "/images/photos/customer-home-sectional-sofa.webp",
   "category": "Moving",
   "alt": "Large leather sectional sofa in a customer home"
  },
  {
   "path": "/images/photos/customer-living-room.webp",
   "category": "Moving",
   "alt": "Furnished living room ready to be moved"
  },
  {
   "path": "/images/photos/crew-assembling-canopy-bed.webp",
   "category": "Assembly and mounting",
   "alt": "Mover assembling a four-poster canopy bed"
  },
  {
   "path": "/images/photos/bed-frame-assembled-with-drawers.webp",
   "category": "Assembly and mounting",
   "alt": "Assembled wooden bed frame with storage drawers"
  },
  {
   "path": "/images/photos/dresser-assembly-finished-frame.webp",
   "category": "Assembly and mounting",
   "alt": "Dresser frame assembled by the crew"
  },
  {
   "path": "/images/photos/dresser-assembly-panels-laid-out.webp",
   "category": "Assembly and mounting",
   "alt": "Dresser panels and tools laid out before assembly"
  },
  {
   "path": "/images/photos/cabinet-assembly-in-progress.webp",
   "category": "Assembly and mounting",
   "alt": "Cabinet assembly in progress"
  },
  {
   "path": "/images/photos/drawer-unit-assembly-in-progress.webp",
   "category": "Assembly and mounting",
   "alt": "Drawer unit being assembled on the floor"
  },
  {
   "path": "/images/photos/tv-and-fireplace-unit-set-up.webp",
   "category": "Assembly and mounting",
   "alt": "Television set up on a fireplace unit"
  },
  {
   "path": "/images/photos/tv-wall-mount-installed.webp",
   "category": "Assembly and mounting",
   "alt": "Articulating TV wall mount installed on a wall"
  },
  {
   "path": "/images/photos/bagged-trash-pickup-load.webp",
   "category": "Junk removal",
   "alt": "Pickup loaded with bagged trash for removal"
  },
  {
   "path": "/images/photos/yard-debris-pickup-load.webp",
   "category": "Junk removal",
   "alt": "Pickup loaded with branches and yard debris"
  },
  {
   "path": "/images/photos/junk-removal-bags-and-debris.webp",
   "category": "Junk removal",
   "alt": "Truck bed full of trash bags and debris"
  },
  {
   "path": "/images/photos/branded-pickup-with-load.webp",
   "category": "Trucks",
   "alt": "MASHI Movers pickup carrying wrapped furniture"
  },
  {
   "path": "/images/photos/branded-pickup-door-sign.webp",
   "category": "Trucks",
   "alt": "MASHI Movers pickup with the logo on the door"
  },
  {
   "path": "/images/photos/truck-with-ramp-and-load.webp",
   "category": "Trucks",
   "alt": "Moving truck with ramp down and a full load"
  },
  {
   "path": "/images/photos/two-moving-trucks-parked.webp",
   "category": "Trucks",
   "alt": "Two moving trucks parked and loading"
  },
  {
   "path": "/images/photos/box-truck-and-pickup-parked.webp",
   "category": "Trucks",
   "alt": "Box truck and pickup parked side by side"
  }
 ]
}
JSON, true);

        foreach ($data['services'] as $i => $s) {
            ServiceItem::updateOrCreate(['slug' => $s['slug']], $s + ['active' => true, 'sort_order' => $i + 1]);
        }
        foreach ($data['faqs'] as $i => $f) {
            Faq::firstOrCreate(['question' => $f['question']], $f + ['sort_order' => $i + 1]);
        }
        foreach ($data['gallery'] as $i => $g) {
            GalleryItem::firstOrCreate(['path' => $g['path']], $g + ['sort_order' => $i + 1]);
        }
        if (Review::count() === 0) {
            foreach ($data['reviews'] as $i => $r) {
                Review::create($r + ['rating' => 5, 'source' => 'manual', 'featured' => true, 'visible' => true, 'sort_order' => $i + 1]);
            }
        }
    }
}
