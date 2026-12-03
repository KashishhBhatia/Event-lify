import React, { useEffect, useMemo, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Container,
  Dialog, DialogActions, DialogContent, DialogTitle, FormControl, Grid,
  InputLabel, MenuItem, Select, Stack, TextField, Typography,
} from "@mui/material";
import { CalendarMonth, LocationOn, Search, Storefront, EventAvailable } from "@mui/icons-material";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import Navbar from "../components/Navbar";
import {
  applyToOpportunity, getMyOpportunityApplications, getOpportunities,
} from "../../helpers/apiCommunicators";

const CATEGORIES = [
  "All crafts", "Chikankari", "Banarasi Silk", "Brassware", "Pottery",
  "Woodwork", "Carpet Weaving", "Handicrafts", "Food Processing", "Other",
];
const TYPES = [
  { value: "", label: "All opportunity types" },
  { value: "EXHIBITION", label: "Exhibitions" },
  { value: "FAIR", label: "Fairs" },
  { value: "MELA", label: "Melas" },
  { value: "HAAT", label: "Markets & haats" },
  { value: "CULTURAL_EVENT", label: "Cultural events" },
  { value: "PERFORMANCE", label: "Performances" },
  { value: "WORKSHOP", label: "Workshops" },
  { value: "BUYER_MEET", label: "Buyer meets" },
];
const PARTICIPATION_LABELS = {
  EXHIBITOR: "Exhibitor", VENDOR: "Vendor", PERFORMER: "Performer",
  CRAFT_DEMONSTRATOR: "Craft demonstrator", WORKSHOP_PROVIDER: "Workshop provider",
};

function formatFee(fee) {
  return Number(fee) === 0 ? "Free participation" : `₹${Number(fee).toLocaleString("en-IN")} participation fee`;
}

export default function Opportunities() {
  const { authUser } = useAuth();
  const navigate = useNavigate();
  const [opportunities, setOpportunities] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [district, setDistrict] = useState("");
  const [type, setType] = useState("");
  const [tab, setTab] = useState("discover");
  const [selected, setSelected] = useState(null);
  const [participationType, setParticipationType] = useState("");
  const [productOrSkill, setProductOrSkill] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadOpportunities = async () => {
    setLoading(true);
    setError("");
    const result = await getOpportunities({
      search, category, district, type,
    });
    if (result.error) setError(result.error);
    else setOpportunities(result.opportunities || []);
    setLoading(false);
  };

  useEffect(() => {
    loadOpportunities();
  }, [category, district, type]);

  useEffect(() => {
    if (tab !== "applications" || !authUser) return;
    const loadApplications = async () => {
      setApplicationsLoading(true);
      const result = await getMyOpportunityApplications();
      if (result.error) setError(result.error);
      else setApplications(result.applications || []);
      setApplicationsLoading(false);
    };
    loadApplications();
  }, [tab, authUser]);

  const visibleOpportunities = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return opportunities;
    return opportunities.filter((item) =>
      [item.title, item.description, item.category, item.city, item.district, item.venue]
        .filter(Boolean).some((value) => value.toLowerCase().includes(term))
    );
  }, [opportunities, search]);

  const openApplication = (opportunity) => {
    if (!authUser) {
      navigate("/login", { state: { from: "/opportunities" } });
      return;
    }
    setSelected(opportunity);
    setParticipationType(opportunity.participationTypes?.[0] || "EXHIBITOR");
    setProductOrSkill("");
    setMessage("");
    setNotice("");
  };

  const submitApplication = async () => {
    if (!productOrSkill.trim()) return;
    setSubmitting(true);
    const result = await applyToOpportunity(selected._id, {
      participationType, productOrSkill, message,
    });
    setSubmitting(false);
    if (result.error) {
      setNotice(result.error);
      return;
    }
    setSelected(null);
    setNotice("Your application has been submitted successfully.");
    setTab("applications");
  };

  return (
    <>
      <Navbar />
      <Box sx={{ bgcolor: "#F8FAFC", minHeight: "100vh", pb: 8 }}>
        <Box sx={{ bgcolor: "#7F1D1D", color: "white", py: { xs: 5, md: 7 } }}>
          <Container maxWidth="lg">
            <Chip label="ODOP SAATHI · EVENTLIFY" sx={{ bgcolor: "rgba(255,255,255,.15)", color: "white", mb: 2 }} />
            <Typography variant="h3" component="h1" fontWeight={800} sx={{ fontSize: { xs: "2rem", md: "3rem" }, maxWidth: 760 }}>
              Find the right place to showcase your craft.
            </Typography>
            <Typography sx={{ mt: 2, color: "rgba(255,255,255,.82)", maxWidth: 700, fontSize: { xs: 1, md: 1.15 } }}>
              Discover exhibitions, fairs, haats, buyer meets and cultural opportunities matched to your craft and location.
            </Typography>
          </Container>
        </Box>

        <Container maxWidth="lg" sx={{ mt: -3 }}>
          <Card elevation={3} sx={{ borderRadius: 3, p: { xs: 2, md: 2.5 } }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField fullWidth size="small" placeholder="Search craft, event or city" value={search} onChange={(e) => setSearch(e.target.value)} InputProps={{ startAdornment: <Search sx={{ mr: 1, color: "text.secondary" }} /> }} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Craft category</InputLabel>
                  <Select value={category} label="Craft category" onChange={(e) => setCategory(e.target.value)}>
                    <MenuItem value="">All crafts</MenuItem>
                    {CATEGORIES.filter((item) => item !== "All crafts").map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <TextField fullWidth size="small" label="District / city" value={district} onChange={(e) => setDistrict(e.target.value)} />
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Opportunity type</InputLabel>
                  <Select value={type} label="Opportunity type" onChange={(e) => setType(e.target.value)}>
                    {TYPES.map((item) => <MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            {authUser && (
              <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                <Button variant={tab === "discover" ? "contained" : "text"} onClick={() => setTab("discover")}>Discover opportunities</Button>
                <Button variant={tab === "applications" ? "contained" : "text"} onClick={() => setTab("applications")}>My applications</Button>
              </Stack>
            )}
          </Card>

          {notice && <Alert severity="success" sx={{ mt: 3 }} onClose={() => setNotice("")}>{notice}</Alert>}
          {error && <Alert severity="error" sx={{ mt: 3 }} onClose={() => setError("")}>{error}</Alert>}

          {tab === "discover" ? (
            <Box sx={{ mt: 4 }}>
              <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} sx={{ mb: 2 }}>
                <Box>
                  <Typography variant="h5" fontWeight={750} color="#1E293B">Opportunities for artisans</Typography>
                  <Typography color="text.secondary" variant="body2">Only published and verified opportunities are shown.</Typography>
                </Box>
                <Typography color="text.secondary" variant="body2">{visibleOpportunities.length} opportunities</Typography>
              </Stack>
              {loading ? <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}><CircularProgress /></Box> :
                visibleOpportunities.length === 0 ? (
                  <Card sx={{ p: 5, textAlign: "center", borderRadius: 3 }}>
                    <EventAvailable sx={{ fontSize: 42, color: "#94A3B8", mb: 1 }} />
                    <Typography variant="h6" fontWeight={700}>No matching opportunities yet</Typography>
                    <Typography color="text.secondary">Try another craft category or location. New verified opportunities will appear here.</Typography>
                  </Card>
                ) : (
                  <Grid container spacing={2.5}>
                    {visibleOpportunities.map((item) => (
                      <Grid item xs={12} sm={6} lg={4} key={item._id}>
                        <Card sx={{ height: "100%", display: "flex", flexDirection: "column", borderRadius: 3, border: "1px solid #E2E8F0", boxShadow: "0 4px 18px rgba(15,23,42,.04)" }}>
                          {item.coverImage && <Box component="img" src={item.coverImage} alt={item.title} sx={{ width: "100%", height: 170, objectFit: "cover" }} />}
                          <CardContent sx={{ p: 2.5, display: "flex", flexDirection: "column", flex: 1 }}>
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
                              <Chip size="small" color="primary" variant="outlined" label={item.opportunityType?.replaceAll("_", " ")} />
                              <Chip size="small" label={item.category} />
                            </Stack>
                            <Typography variant="h6" fontWeight={750} sx={{ lineHeight: 1.3 }}>{item.title}</Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, minHeight: 42 }}>{item.description}</Typography>
                            <Stack spacing={1} sx={{ mt: 2 }}>
                              <Stack direction="row" spacing={1} alignItems="center"><CalendarMonth fontSize="small" color="action" /><Typography variant="body2">{dayjs(item.startDate).format("D MMM YYYY")} – {dayjs(item.endDate).format("D MMM YYYY")}</Typography></Stack>
                              <Stack direction="row" spacing={1} alignItems="center"><LocationOn fontSize="small" color="action" /><Typography variant="body2">{item.venue}, {item.city}, {item.district}</Typography></Stack>
                              <Stack direction="row" spacing={1} alignItems="center"><Storefront fontSize="small" color="action" /><Typography variant="body2">{formatFee(item.participationFee)}</Typography></Stack>
                            </Stack>
                            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 2 }}>
                              {(item.participationTypes || []).map((value) => <Chip key={value} size="small" variant="outlined" label={PARTICIPATION_LABELS[value] || value} />)}
                            </Stack>
                            {item.applicationDeadline && <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5 }}>Apply by {dayjs(item.applicationDeadline).format("D MMM YYYY")}</Typography>}
                            <Button fullWidth variant="contained" sx={{ mt: "auto", pt: 1, borderRadius: 2, textTransform: "none", bgcolor: "#991B1B", "&:hover": { bgcolor: "#7F1D1D" } }} onClick={() => openApplication(item)}>Apply to participate</Button>
                            {item.sourceName && <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>Source: {item.sourceName} {item.sourceUrl && <>· <a href={item.sourceUrl} target="_blank" rel="noreferrer">View source</a></>}</Typography>}
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
            </Box>
          ) : (
            <Box sx={{ mt: 4 }}>
              <Typography variant="h5" fontWeight={750} sx={{ mb: 2 }}>My applications</Typography>
              {applicationsLoading ? <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress /></Box> :
                applications.length === 0 ? <Alert severity="info">You have not applied to any opportunities yet.</Alert> :
                <Stack spacing={2}>
                  {applications.map((application) => (
                    <Card key={application._id} sx={{ borderRadius: 3 }}>
                      <CardContent>
                        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={1}>
                          <Box>
                            <Typography fontWeight={750}>{application.opportunity?.title || "Opportunity"}</Typography>
                            <Typography variant="body2" color="text.secondary">{application.participationType?.replaceAll("_", " ")} · {application.productOrSkill}</Typography>
                          </Box>
                          <Chip label={application.status} color={application.status === "APPROVED" ? "success" : application.status === "REJECTED" ? "error" : "default"} />
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              }
            </Box>
          )}
        </Container>
      </Box>

      <Dialog open={Boolean(selected)} onClose={() => !submitting && setSelected(null)} fullWidth maxWidth="sm">
        <DialogTitle>Apply to participate</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>{selected?.title}</Typography>
          <Stack spacing={2}>
            <FormControl fullWidth>
              <InputLabel>How would you like to participate?</InputLabel>
              <Select value={participationType} label="How would you like to participate?" onChange={(e) => setParticipationType(e.target.value)}>
                {(selected?.participationTypes || []).map((value) => <MenuItem key={value} value={value}>{PARTICIPATION_LABELS[value] || value}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField label="Your craft, product or skill" value={productOrSkill} onChange={(e) => setProductOrSkill(e.target.value)} required fullWidth multiline minRows={2} placeholder="e.g. Hand-embroidered Chikankari kurtas" />
            <TextField label="Message to organiser (optional)" value={message} onChange={(e) => setMessage(e.target.value)} fullWidth multiline minRows={3} placeholder="Tell the organiser about your work or requirements." />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setSelected(null)} disabled={submitting}>Cancel</Button>
          <Button variant="contained" onClick={submitApplication} disabled={submitting || !productOrSkill.trim()}>{submitting ? "Submitting..." : "Submit application"}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
