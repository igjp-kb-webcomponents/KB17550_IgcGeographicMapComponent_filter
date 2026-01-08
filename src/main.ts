import "./style.css";
import "igniteui-webcomponents/themes/light/bootstrap.css";

import {
  IgcGeographicMapModule,
  IgcGeographicMapComponent,
  IgcOpenStreetMapImagery,
  IgcTileGeneratorMapImagery,
  IgcGeographicTileSeriesComponent,
} from "@infragistics/igniteui-webcomponents-maps";

import { IgcDataChartInteractivityModule } from "@infragistics/igniteui-webcomponents-charts";
import { ModuleManager, IgcHeatTileGenerator } from "@infragistics/igniteui-webcomponents-core";

ModuleManager.register(IgcDataChartInteractivityModule, IgcGeographicMapModule);

const geoMap = document.getElementById("geoMap") as IgcGeographicMapComponent;
if (!geoMap) {
  throw new Error("geoMap not found");
}

geoMap.backgroundContent = new IgcOpenStreetMapImagery();
geoMap.zoomable = true;

geoMap.zoomToGeographic({
  left: -134.5,
  top: 16.0,
  width: 70.0,
  height: 37.0,
});

const url = "https://static.infragistics.com/xplatform/data/UsaCitiesPopulation.csv";

fetch(url)
  .then((res) => res.text())
  .then((csv) => createHeatMap(csv));

const createHeatMap = (csvData: string) => {
  const csvLines = csvData.split("\n");
  console.log("csv lines:", csvLines.length);

  const latitudes: number[] = [];
  const longitudes: number[] = [];
  const populations: number[] = [];

  for (let i = 1; i < csvLines.length; i++) {
    const line = csvLines[i].trim();
    if (!line) continue;

    const cols = line.split(",");
    latitudes.push(Number(cols[1]));
    longitudes.push(Number(cols[2]));
    populations.push(Number(cols[3]));
  }

  console.log("points:", latitudes.length);

  const heatGen = new IgcHeatTileGenerator();
  heatGen.xValues = longitudes;
  heatGen.yValues = latitudes;
  heatGen.values = populations;

  heatGen.blurRadius = 6;
  heatGen.maxBlurRadius = 20;
  heatGen.useBlurRadiusAdjustedForZoom = true;

  heatGen.minimumColor = "rgba(100, 255, 0, 0.5)";
  heatGen.maximumColor = "rgba(255, 0, 0, 0.8)";

  heatGen.useGlobalMinMax = true;
  heatGen.useGlobalMinMaxAdjustedForZoom = true;
  heatGen.useLogarithmicScale = true;
  heatGen.useWebWorkers = false;
  heatGen.scaleColors = ["rgba(0, 0, 255, .25)", "rgba(0, 255, 255, .35)", "rgba(50,205,50, .35)", "rgba(255, 255, 0, .7)", "rgba(255, 0, 0, .8)"];

  const tileImagery = new IgcTileGeneratorMapImagery();
  tileImagery.tileGenerator = heatGen;
  const heatSeries = new IgcGeographicTileSeriesComponent();
  heatSeries.tileImagery = tileImagery;

  geoMap.series.add(heatSeries);
};
