-- WIB calendar days. Anonymous visits never carry a browser or account identifier.
CREATE TABLE IF NOT EXISTS site_analytics (
  day TEXT NOT NULL,
  source TEXT NOT NULL,
  event TEXT NOT NULL CHECK(event IN ('visit','card_view','card_click','home_click')),
  actor TEXT NOT NULL,
  hits INTEGER NOT NULL DEFAULT 1,
  CHECK ((event='visit' AND actor='') OR (event!='visit' AND length(actor)=64)),
  PRIMARY KEY(day,source,event,actor)
) WITHOUT ROWID;
