/*global QUnit*/

jQuery.sap.require("sap.ui.qunit.qunit-css");
jQuery.sap.require("sap.ui.thirdparty.qunit");
jQuery.sap.require("sap.ui.qunit.qunit-junit");
QUnit.config.autostart = false;

// We cannot provide stable mock data out of the template.
// If you introduce mock data, by adding .json files in your webapp/localService/mockdata folder you have to provide the following minimum data:
// * At least 3 KasbonHeaderSet in the list
// * All 3 KasbonHeaderSet have at least one toKasbonDetails

sap.ui.require([
	"sap/ui/test/Opa5",
	"imip/co/id/approvalKasbon/test/integration/pages/Common",
	"sap/ui/test/opaQunit",
	"imip/co/id/approvalKasbon/test/integration/pages/App",
	"imip/co/id/approvalKasbon/test/integration/pages/Browser",
	"imip/co/id/approvalKasbon/test/integration/pages/Master",
	"imip/co/id/approvalKasbon/test/integration/pages/Detail",
	"imip/co/id/approvalKasbon/test/integration/pages/NotFound"
], function (Opa5, Common) {
	"use strict";
	Opa5.extendConfig({
		arrangements: new Common(),
		viewNamespace: "imip.co.id.approvalKasbon.view."
	});

	sap.ui.require([
		"imip/co/id/approvalKasbon/test/integration/MasterJourney",
		"imip/co/id/approvalKasbon/test/integration/NavigationJourney",
		"imip/co/id/approvalKasbon/test/integration/NotFoundJourney",
		"imip/co/id/approvalKasbon/test/integration/BusyJourney"
	], function () {
		QUnit.start();
	});
});