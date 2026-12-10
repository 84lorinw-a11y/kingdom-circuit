"""Reviewed contradictions must remain honest through repeated source refreshes."""
import copy
import json
from pathlib import Path
import sys
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from apply_verified_show_information import enrich
from show_information_model import normalize
from show_information import detail_transform, schema_blocks, event_schemas
from test_show_information import fixture
ROOT=Path(__file__).resolve().parents[1]

class SourceConflictGuards(unittest.TestCase):
    def setUp(self):
        self.registry=json.loads((ROOT/'config/verified-show-information.json').read_text())['events']
    def reviewed(self,part):
        return next(e for e in self.registry if part in e['id'])
    def stale(self,item,field=None):
        correction=next(c for c in reversed(item['corrections']) if field is None or field in c['expected'])
        return {'id':item['id'],'startDate':item['startDate'],'city':item['city'],'state':item['state'],'country':item['country'],'venue':item['expectedVenue'],'address':item.get('expectedAddress',''),**copy.deepcopy(correction['expected'])}
    def test_owner_resolved_times_survive_curated_refresh_without_overwriting_later_times(self):
        for part, clock, iso, doors in (
            ('ignite-and-unite-tour-daytona','18:00','2026-11-13T18:00:00-05:00','17:30'),
            ('heliopolis-soundoff','22:00','2026-11-13T22:00:00-06:00',''),
        ):
            item=self.reviewed(part); original=self.stale(item,'startTime'); result=enrich(original,[item])
            self.assertEqual(result['startTime'],clock);self.assertEqual(result['startDateTime'],iso)
            self.assertEqual(result.get('doorsTime',''),doors);self.assertFalse(result['publicNotice'])
            self.assertEqual(enrich(result,[item]),result)
            self.assertEqual(normalize(result)['schemaStartDate'],iso)
            moved=copy.deepcopy(original);moved['startTime']='20:15';moved['startDateTime']=item['startDate']+'T20:15:00-05:00'
            self.assertEqual(enrich(moved,[item])['startTime'],'20:15')
            # All earlier reviewed source variants resolve to the latest owner
            # decision, while genuinely new clocks above remain untouched.
            for correction in item['corrections']:
                if 'startTime' not in correction['expected']: continue
                stale={**original,**copy.deepcopy(correction['expected'])}
                self.assertEqual(enrich(stale,[item])['startTime'],clock)
        calgary=enrich(self.stale(self.reviewed('heliopolis-soundoff'),'startTime'),self.registry)
        self.assertEqual(calgary['ageRestriction'],'Under 18 must be accompanied by a parent or legal guardian.')
        self.assertEqual(calgary['organizer']['name'],'Music Calgary')
        self.assertNotIn('11:00 PM',calgary['publicDescription'])
    def test_disputed_venue_does_not_become_schema_fact(self):
        item=copy.deepcopy(self.reviewed('hhwg-christmas'))
        item['corrections']=[c for c in item['corrections'] if c['reviewedAt']=='2026-11-05']
        result=enrich(self.stale(item),[item]);norm=normalize(result)
        self.assertEqual(norm['venueLabel'],'Venue not confirmed');self.assertFalse(norm['address']);self.assertFalse(norm['postalCode'])
        rendered=detail_transform(fixture(),norm)
        schema=next(event_schemas(schema_blocks(rendered)[0][1]))
        self.assertNotIn('name',schema['location']);self.assertNotIn('streetAddress',schema['location']['address'])
        self.assertIn('register through Eventbrite for the giveaways',result['price'])
    def test_royse_city_confirmed_church_and_conflicting_times_survive_refresh(self):
        item = self.reviewed('hhwg-christmas')
        original = next(c for c in item['corrections']
                        if c['expected'].get('venue') == 'Royse City High School')
        times = next(c for c in item['corrections']
                     if c['expected'].get('doorsTime') == '16:00')
        for prior in (original['expected'], original['facts']):
            stale = dict(id=item['id'], startDate=item['startDate'], city=item['city'],
                         state=item['state'], country=item['country'], **prior, **times['expected'])
            result = enrich(stale, [item])
            norm = normalize(result)
            self.assertEqual(enrich(result, [item]), result)
            self.assertEqual(norm['schemaStartDate'], '2026-12-12')
            self.assertEqual(norm['venueLabel'], 'New Hope Baptist Church')
            self.assertEqual(norm['address'], '801 E. Old Greenville Rd')
            self.assertEqual(norm['postalCode'], '75189')
            for field in ('publicNotice', 'scheduleNote'):
                self.assertIn('Jai Symphony announces 2 PM doors and a 3:30 PM concert', result[field])
                self.assertIn('Eventbrite lists 4 PM doors and a 5 PM concert', result[field])
            rendered = detail_transform(fixture(), norm)
            schema = next(event_schemas(schema_blocks(rendered)[0][1]))
            self.assertEqual(schema['startDate'], '2026-12-12')
            self.assertEqual(schema['location']['address']['streetAddress'], '801 E. Old Greenville Rd')

    def test_artist_published_rsvp_location_restored_without_inventing_walk_in_access(self):
        # Exercise the November 5 scheduled-show source conflict. The live
        # registry also contains the later, authorized postponement correction,
        # which intentionally removes these obsolete RSVP instructions.
        item=copy.deepcopy(self.reviewed('babytooth-experience-huntington'))
        item['corrections']=[c for c in item['corrections'] if c['reviewedAt']=='2026-11-05']
        self.assertEqual(len(item['corrections']),2)
        original=self.stale(item,'address');original['status']='scheduled'
        result=enrich(original,[item]);norm=normalize(result)
        self.assertFalse(norm['private']);self.assertEqual(norm['address'],'15202 Transistor Lane');self.assertEqual(norm['postalCode'],'92649')
        self.assertEqual(enrich(result,[item]),result)
        rendered=detail_transform(fixture(),norm)
        self.assertIn('15202 Transistor Lane',rendered);self.assertIn('92649',rendered)
        self.assertIn('RSVP/application required',rendered)
        private=normalize(enrich({**original,'admission':'private'},[item]))
        self.assertTrue(private['private']);self.assertFalse(private['address']);self.assertFalse(private['postalCode'])
    def test_postponement_removes_old_rsvp_instructions_but_preserves_recorded_location(self):
        from add_past_show_archives import past_page
        item=self.reviewed('babytooth-experience-huntington')
        seed=next(e for e in json.loads((ROOT/'config/manual-events.json').read_text())
                  if e['id']=='babytooth-experience-huntington-beach-2026-11-21')
        self.assertEqual(seed['status'],'postponed')
        stale_rsvp=next(c for c in item['corrections']
                        if c['reviewedAt']=='2026-11-12' and 'admissionRestriction' in c['expected'])
        for extra in ({}, {**copy.deepcopy(stale_rsvp['expected']),
                           'officialUrl':'https://partiful.com/e/9wVqEVujrtfNv03Vr5C7'}):
            original={**copy.deepcopy(seed),**extra}
            result=enrich(original,[item]);norm=normalize(result)
            with self.subTest(stale=bool(extra)):
                self.assertEqual(result['status'],'postponed')
                self.assertEqual(result['officialUrl'],'https://www.instagram.com/p/Dfpun-3It0P/')
                self.assertEqual(result['admissionRestriction'],'')
                self.assertEqual(enrich(result,[item]),result)
                for field in ('id','startDate','endDate','artists','advertisedBilling','image','firstSeen'):
                    self.assertEqual(result[field],seed[field],field)
                self.assertFalse(norm['private']);self.assertEqual(norm['address'],'15202 Transistor Lane')
                self.assertEqual(norm['postalCode'],'92649');self.assertIsNone(norm['offer'])
                rendered=detail_transform(past_page(ROOT,result,set()),norm)
                self.assertIn('New date to be announced.',rendered)
                self.assertNotIn('RSVP/application',rendered)
                self.assertIn('15202 Transistor Lane',rendered);self.assertIn('92649',rendered)
                schema=next(event_schemas(schema_blocks(rendered)[0][1]))
                self.assertEqual(schema['eventStatus'],'https://schema.org/EventPostponed')
                self.assertEqual(schema['startDate'],'2026-11-21');self.assertNotIn('offers',schema)

if __name__=='__main__':unittest.main()
