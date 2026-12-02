# Structural Steel Section Lookup & Eurocode 3 Member Check (`steel-sections`)

Computes rolled I/H section geometric properties from standard **BS EN 10365 / BS 4-1** nominal dimensions ($h, b, t_w, t_f, r$) including root-fillet contributions, and performs **Eurocode 3 (EN 1993-1-1:2005)** Class 1–4 cross-section classification, bending resistance ($M_{c,Rd}$ with high-shear interaction), shear resistance ($V_{pl,Rd}$), SLS UDL deflection ($\delta = 5wL^4/384EI$), and flexural buckling ($N_{b,Rd}$).
