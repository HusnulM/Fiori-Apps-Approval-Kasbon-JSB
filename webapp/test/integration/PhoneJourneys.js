/*global QUnit*/

jQuery.sap.require("sap.ui.qunit.qunit-css");
jQuery.sap.require("sap.ui.thirdparty.qunit");
jQuery.sap.require("sap.ui.qunit.qunit-junit");
QUnit.config.autostart = false;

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
		"imip/co/id/approvalKasbon/test/integration/NavigationJourneyPhone",
		"imip/co/id/approvalKasbon/test/integration/NotFoundJourneyPhone",
		"imip/co/id/approvalKasbon/test/integration/BusyJourneyPhone"
	], function () {
		QUnit.start();
	});
});